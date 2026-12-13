type ToastProps = {
  message: string;
};

export function Toast({ message }: ToastProps) {
  return (
    <div id="toast" role="status" className={message ? "on" : ""}>
      {message}
    </div>
  );
}
