import svgPaths from "./svg-nl7g635rcl";
import { useState } from "react";

interface IPhoneProps {
  onBackToLogin?: () => void;
  onResetPassword?: (email: string) => void;
}

export default function IPhone({ onBackToLogin, onResetPassword }: IPhoneProps) {
  const [email, setEmail] = useState("");

  const handleSubmit = () => {
    if (email) {
      console.log("Reset password for:", email);
      if (onResetPassword) onResetPassword(email);
      // Show success message
      alert("Password reset link has been sent to your email!");
      // Go back to login
      if (onBackToLogin) onBackToLogin();
    } else {
      alert("Please enter your email address");
    }
  };

  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - Forget Password">
      {/* Back Arrow */}
      <div 
        className="absolute left-[20px] top-[50px] cursor-pointer hover:opacity-70 transition-opacity z-10"
        onClick={onBackToLogin}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 18L9 12L15 6" stroke="#252525" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* Email Icon */}
      <div className="absolute left-[calc(80%+25.6px)] size-[24px] top-[355px]" data-name="ic:outline-email">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
          <g id="ic:outline-email">
            <path d={svgPaths.p1ecc0980} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector" />
          </g>
        </svg>
      </div>

      {/* Email Input */}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[342px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />

      {/* Submit Button */}
      <div 
        className="absolute bg-[#5ab6a4] h-[50px] left-[20px] rounded-[10px] top-[420px] w-[350px] cursor-pointer hover:bg-[#4a9d8e] transition-colors flex items-center justify-center"
        onClick={handleSubmit}
      >
        <p className="font-['Mulish:SemiBold',sans-serif] font-semibold text-[20px] text-white">Send Reset Link</p>
      </div>

      {/* Illustration */}
      <div className="absolute h-[251px] left-[calc(20%-3.6px)] top-[46px] w-[321px]" data-name="undraw_adventure_map_hnin 2">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 321 251">
          <g id="undraw_adventure_map_hnin 2">
            <path d={svgPaths.p6ccae00} fill="var(--fill-0, #CBCBCB)" id="Vector" />
            <path d={svgPaths.pf96ef80} fill="var(--fill-0, #CBCBCB)" id="Vector_2" />
            <path d={svgPaths.p3e812a40} fill="var(--fill-0, #CBCBCB)" id="Vector_3" />
            <path d={svgPaths.p24804160} fill="var(--fill-0, #CBCBCB)" id="Vector_4" />
            <path d={svgPaths.p385b3e00} fill="var(--fill-0, #CBCBCB)" id="Vector_5" />
            <path d={svgPaths.p28c4d900} fill="var(--fill-0, #E5E5E5)" id="Vector_6" />
            <path d={svgPaths.p27be4170} fill="var(--fill-0, #E5E5E5)" id="Vector_7" />
            <path d={svgPaths.pcf17d00} fill="var(--fill-0, #252525)" id="Vector_8" opacity="0.2" />
            <path d={svgPaths.p3e15c100} fill="var(--fill-0, #252525)" id="Vector_9" />
            <path d={svgPaths.p171ff980} fill="var(--fill-0, #252525)" id="Vector_10" />
            <path d={svgPaths.p9d78280} fill="var(--fill-0, #252525)" id="Vector_11" />
            <path d={svgPaths.p1d708d00} fill="var(--fill-0, #252525)" id="Vector_12" />
            <path d={svgPaths.p255ce400} fill="var(--fill-0, #252525)" id="Vector_13" />
            <path d={svgPaths.p211be380} fill="var(--fill-0, #252525)" id="Vector_14" />
            <g id="Group 27">
              <path d={svgPaths.p2e903e80} fill="var(--fill-0, #6AAB9E)" id="Ellipse 7" />
              <path d={svgPaths.p292034b0} fill="var(--fill-0, #6AAB9E)" id="Path 63" />
              <path d={svgPaths.p2655ee00} fill="var(--fill-0, #6AAB9E)" id="Path 65" />
            </g>
            <path d={svgPaths.p3f148fc0} fill="var(--fill-0, #F1F1F1)" id="Vector_15" />
            <path d={svgPaths.p31f1b180} fill="var(--fill-0, #F1F1F1)" id="Vector_16" />
            <path d={svgPaths.p1ca45580} fill="var(--fill-0, #F1F1F1)" id="Vector_17" />
            <path d={svgPaths.p387fd300} fill="var(--fill-0, #252525)" id="Vector_18" />
            <path d={svgPaths.p15a7e100} fill="var(--fill-0, #252525)" id="Vector_19" />
            <path d={svgPaths.pb5fea10} fill="var(--fill-0, #252525)" id="Vector_20" />
            <path d={svgPaths.p178fc380} fill="var(--fill-0, #CBCBCB)" id="Vector_21" />
            <path d={svgPaths.p11e6400} fill="var(--fill-0, #CBCBCB)" id="Vector_22" />
            <path d={svgPaths.p3eb59100} fill="var(--fill-0, #CBCBCB)" id="Vector_23" />
            <path d={svgPaths.p1a00b480} fill="var(--fill-0, #6AAB9E)" id="Vector_24" />
          </g>
        </svg>
      </div>

      {/* Title */}
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[20px] text-[#252525] text-[24px] text-nowrap top-[184px]">Forget Password</p>
      
      {/* Subtitle */}
      <p className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[20px] text-[#252525] text-[14px] top-[217px] w-[350px]">Enter your email address and we'll send you a link to reset your password</p>
      
      {/* Back to Login */}
      <p className="absolute font-['Mulish:Regular',sans-serif] font-normal leading-[normal] left-[20px] text-[13px] text-black top-[500px] w-[350px] text-center">
        <span>Remember your password? </span>
        <span className="font-['Mulish:Bold',sans-serif] font-bold text-[#5ab6a4] cursor-pointer hover:underline" onClick={onBackToLogin}>Login here</span>
      </p>
    </div>
  );
}