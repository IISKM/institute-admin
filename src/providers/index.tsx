import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "./QueryClientProvider";
import { StoreProvider } from "./StoreProvider";

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <StoreProvider>
      <QueryProvider>
        {children}
        <Toaster position="top-right" richColors />
      </QueryProvider>
    </StoreProvider>
  );
};

export default AppProvider;
