import svgPaths from "./svg-jppv9retq9";

function Frame() {
  return (
    <div className="relative size-[50px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 50 50">
        <g id="Frame 3">
          <circle cx="25" cy="25" fill="var(--fill-0, black)" id="Ellipse 1" r="25" />
          <path d={svgPaths.p33943c00} fill="var(--stroke-0, white)" id="Line 1" />
        </g>
      </svg>
    </div>
  );
}

export default function IPhone() {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 7">
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[10px] text-[36px] text-black text-nowrap top-[104px]">Forgot Password</p>
      <p className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[10px] text-[#252525] text-[14px] top-[184px] w-[321px]">We will send you a secure password reset link to create a new password</p>
      <div className="absolute bg-[#5ab6a4] h-[50px] left-[20px] rounded-[10px] top-[396px] w-[350px]" />
      <p className="absolute font-['Mulish:SemiBold',sans-serif] font-semibold leading-[normal] left-[calc(20%+43.4px)] text-[20px] text-nowrap text-white top-[408px]">Send Reset Link</p>
      <p className="absolute font-['Mulish:SemiBold',sans-serif] font-semibold leading-[normal] left-[calc(20%+24.4px)] text-[13px] text-black text-nowrap top-[496px]">Didn’t receive ? Resend Again</p>
      <p className="absolute font-['Mulish:Regular',sans-serif] font-normal leading-[normal] left-[calc(20%+12.4px)] text-[13px] text-[rgba(0,0,0,0.5)] text-nowrap top-[512px]">Request a new password in 00:30s</p>
      <div className="absolute flex items-center justify-center left-[40px] size-[50px] top-[709px]">
        <div className="flex-none rotate-[180deg] scale-y-[-100%]">
          <Frame />
        </div>
      </div>
      <div className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[297px] w-[350px]" />
      <p className="absolute font-['Mulish:Regular',sans-serif] font-normal leading-[normal] left-[31px] text-[14px] text-[rgba(0,0,0,0.5)] text-nowrap top-[312px]">Registered Email Address</p>
    </div>
  );
}