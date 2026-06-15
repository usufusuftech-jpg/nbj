interface LoadingSpinnerProps {
  small?: boolean;
}

export default function LoadingSpinner({ small = false }: LoadingSpinnerProps) {
  return (
    <div className={`inline-block ${small ? 'w-4 h-4' : 'w-6 h-6'} border-3 border-white border-t-transparent rounded-full animate-spin`} />
  );
}
