type ToastProps = {
  message: string;
};

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-[99] -translate-x-1/2 rounded-full bg-offscript-lime px-4 py-2.5 font-sans text-[13px] font-medium text-offscript-background transition-[opacity,transform] duration-300 max-[820px]:bottom-[calc(64px+env(safe-area-inset-bottom,0px))] ${
        message ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
    >
      {message}
    </div>
  );
}
