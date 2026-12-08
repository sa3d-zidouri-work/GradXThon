// The three ways to make a station's snapshot: take a photo with the in-app camera, choose one
// from the device, or keep the station's stamp alone. The file inputs stay hidden behind the
// buttons (the camera one opens the phone's camera app when a browser can't run the camera).
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { primaryButton, secondaryButton } from "@/components/cards/button-styles";
import { useT } from "@/i18n/use-t";
import { CameraIcon, PictureIcon, StampIcon } from "./snapshot-icons";
import type { PhotoPicker } from "./use-photo-picker";

export function PhotoInputs({ picker }: { picker: PhotoPicker }) {
  const { cameraInput, libraryInput, onPicked } = picker.inputs;
  return (
    <>
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="user"
        hidden
        onChange={onPicked}
      />
      <input ref={libraryInput} type="file" accept="image/*" hidden onChange={onPicked} />
    </>
  );
}

export function PhotoPickButtons({ picker }: { picker: PhotoPicker }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-2">
      <PhotoInputs picker={picker} />
      <button
        type="button"
        className={primaryButton}
        onClick={picker.takePhoto}
        disabled={picker.isBusy}
      >
        <CameraIcon className="size-5" />
        {picker.isBusy ? t("share.photoPreparing") : t("share.photoTake")}
      </button>
      <div className="grid gap-2 min-[440px]:grid-cols-2">
        <button
          type="button"
          className={secondaryButton}
          onClick={picker.choosePhoto}
          disabled={picker.isBusy}
        >
          <PictureIcon className="size-5" />
          {t("share.photoChoose")}
        </button>
        <button
          type="button"
          className={secondaryButton}
          onClick={picker.stampOnly}
          disabled={picker.isBusy}
        >
          <StampIcon className="size-5" />
          {t("share.photoStampOnly")}
        </button>
      </div>
      {picker.couldNotRead && (
        <p role="alert" className="text-sm text-red">
          {t("share.photoCouldNotRead")}
        </p>
      )}
    </div>
  );
}
