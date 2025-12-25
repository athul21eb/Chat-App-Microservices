
import VerifyOtp from "@/components/VerifyOtp";
import { Suspense } from "react";

const VerifyPage = () => {
  return (
    <Suspense fallback={<div  >loading...</div>}>
      <VerifyOtp />
    </Suspense>
  );
};

export default VerifyPage;
