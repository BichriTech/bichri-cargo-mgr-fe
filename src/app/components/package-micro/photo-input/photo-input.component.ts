import { Component, computed, ElementRef, input, OnDestroy, output, signal, viewChild } from '@angular/core';

// Spring Boot refuses files over 1 MB by default, so photos are kept under that
const MAX_BYTES = 950_000;
const MAX_SIDE = 1280;

@Component({
  selector: 'app-photo-input',
  imports: [],
  templateUrl: './photo-input.component.html',
  styleUrl: './photo-input.component.css',
})
export class PhotoInputComponent implements OnDestroy {

  // The address of a photo that is already saved
  savedPhoto = input<string | null>(null);

  // Sends the photo to the form, or null when it is removed
  photoChange = output<Blob | null>();

  private video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private stream: MediaStream | null = null;
  private destroyed = false;

  camera = signal<'off' | 'starting' | 'on'>('off');
  preview = signal<string | null>(null);
  problem = signal('');

  private savedPhotoHidden = signal(false);
  // The new photo if there is one, or the saved one
  picture = computed(() => this.preview() ?? (this.savedPhotoHidden() ? null : this.savedPhoto()));

  async openCamera(): Promise<void> {
    this.problem.set('');

    // Browsers only allow the camera on localhost or on an https address
    if (!navigator.mediaDevices?.getUserMedia) {
      this.problem.set('The camera is not available on this page. Choose a photo instead.');
      return;
    }

    this.camera.set('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: MAX_SIDE } }
      });

      // The page may have been closed while the browser was asking for permission
      if (this.destroyed || this.camera() !== 'starting') {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      this.stream = stream;
      const video = this.video().nativeElement;
      video.srcObject = stream;
      await video.play();
      this.camera.set('on');
    } catch (error) {
      this.closeCamera();
      this.problem.set((error as DOMException)?.name === 'NotAllowedError'
        ? 'The camera is blocked. Allow it in your browser, or choose a photo instead.'
        : 'The camera could not start. Check that no other app is using it, or choose a photo instead.');
    }
  }

  closeCamera(): void {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
    this.camera.set('off');
  }

  async takePhoto(): Promise<void> {
    const video = this.video().nativeElement;
    await this.usePhoto(video, video.videoWidth, video.videoHeight);
    this.closeCamera();
  }

  async chooseFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // lets the user choose the same file again
    if (!file) {
      return;
    }

    this.problem.set('');
    this.closeCamera();
    try {
      const image = await createImageBitmap(file);
      await this.usePhoto(image, image.width, image.height);
      image.close();
    } catch {
      this.problem.set('This file could not be read as a photo. Try a JPG or PNG.');
    }
  }

  // The package still has its saved photo, but the backend could not send it
  savedPhotoFailed(): void {
    if (!this.preview()) {
      this.savedPhotoHidden.set(true);
      this.problem.set('The saved photo could not be shown. It stays on the package unless you add a new one.');
    }
  }

  removePhoto(): void {
    this.savedPhotoHidden.set(true);
    this.clearPreview();
    this.photoChange.emit(null);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.closeCamera();
    this.clearPreview();
  }

  private async usePhoto(source: CanvasImageSource, width: number, height: number): Promise<void> {
    const photo = await this.toPng(source, width, height);
    if (this.destroyed) {
      return;
    }
    this.clearPreview();
    this.preview.set(URL.createObjectURL(photo));
    this.photoChange.emit(photo);
  }

  // The backend stores photos as PNG. Make the picture smaller until it fits.
  private async toPng(source: CanvasImageSource, width: number, height: number): Promise<Blob> {
    let scale = Math.min(1, MAX_SIDE / Math.max(width, height));

    while (true) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);

      const photo = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!photo) {
        throw new Error('The photo could not be created');
      }
      if (photo.size <= MAX_BYTES) {
        return photo;
      }
      scale *= 0.85;
    }
  }

  private clearPreview(): void {
    const url = this.preview();
    if (url) {
      URL.revokeObjectURL(url);
      this.preview.set(null);
    }
  }
}
