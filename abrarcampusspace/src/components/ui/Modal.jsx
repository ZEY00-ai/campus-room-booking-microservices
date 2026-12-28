import { useLayoutEffect, useRef } from "react";
import Icon from "./Icon";

const VARIANTS = {
  // bottom sheet di mobile, slide-over kanan di desktop
  drawer:
    "mx-0 mb-0 mt-auto w-full max-w-none max-h-[90dvh] rounded-t-2xl sm:my-0 sm:ml-auto sm:h-dvh sm:max-h-dvh sm:w-[440px] sm:rounded-none",
  center: "modal-pop m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl",
};

export default function Modal({
  title,
  onClose,
  variant = "drawer",
  children,
}) {
  const ref = useRef(null);

  // <dialog> native sudah menangani focus trap dan Esc
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`overflow-y-auto bg-white p-0 text-ink ${VARIANTS[variant]}`}
    >
      <div className="min-h-full p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="btn btn-outline size-11 px-0"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
