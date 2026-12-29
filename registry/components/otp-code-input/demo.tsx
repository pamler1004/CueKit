import * as React from "react";
import { OtpCodeInput, type OtpCodeInputProps } from "./index";

const button = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const [code, setCode] = React.useState("482");
  const [status, setStatus] = React.useState<OtpCodeInputProps["status"]>("idle");
  const zh = locale === "zh";
  const input = (
    <OtpCodeInput
      ariaLabel={zh ? "六位验证码" : "Six-digit verification code"}
      value={code}
      status={status}
      onValueChange={(next) => { setCode(next); setStatus("idle"); }}
      onComplete={(next) => setStatus(next === "482619" ? "success" : "error")}
    />
  );
  if (compact) return <div inert className="flex w-full justify-center">{input}</div>;
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {input}
      <p role="status" className="text-center text-[13px] text-muted-foreground">
        {status === "success" ? (zh ? "验证通过" : "Code accepted") : (
          <>
            {status === "error" ? (zh ? "验证码不对，请输入 " : "Incorrect code. Try ") : (zh ? "输入或粘贴示例验证码 " : "Type or paste ")}
            <span className="font-mono tabular-nums text-foreground">482619</span>
          </>
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={button} onClick={() => { setCode("482619"); setStatus("success"); }}>{zh ? "填入正确码" : "Valid code"}</button>
        <button type="button" className={button} onClick={() => { setCode("482691"); setStatus("error"); }}>{zh ? "填入错码" : "Wrong code"}</button>
        <button type="button" className={button} onClick={() => { setCode(""); setStatus("idle"); }}>{zh ? "清空" : "Clear"}</button>
      </div>
    </div>
  );
}
