import svgPaths from "./svg-nl7g635rcl";
import { useState } from "react";

interface IPhoneProps {
  onLogin?: (email: string, password: string) => void;
  onForgotPassword?: () => void;
  onRegisterNow?: () => void;
}

export default function IPhone({ onLogin, onForgotPassword, onRegisterNow }: IPhoneProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = () => {
    if (email && password) {
      console.log("Login:", { email, password, rememberMe });
      if (onLogin) onLogin(email, password);
    } else {
      alert("Please enter both email and password");
    }
  };

  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 5">
      <div className="absolute left-[calc(80%+25.6px)] size-[24px] top-[355px]" data-name="ic:outline-email">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
          <g id="ic:outline-email">
            <path d={svgPaths.p1ecc0980} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector" />
          </g>
        </svg>
      </div>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[342px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <input
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[404px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <div 
        className="absolute bg-[#5ab6a4] h-[50px] left-[20px] rounded-[10px] top-[726px] w-[350px] cursor-pointer hover:bg-[#4a9d8e] transition-colors"
        onClick={handleSubmit}
      />
      <div 
        className="absolute left-[calc(80%+25.6px)] overflow-clip size-[24px] top-[417px] cursor-pointer z-10"
        onClick={() => setShowPassword(!showPassword)}
        data-name="iconamoon:eye-off-bold"
      >
        <div className="absolute inset-[16.67%_8.33%]" data-name="Group">
          <div className="absolute inset-[-7.81%_-6.25%]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22.5 18.5">
              <g id="Group">
                <path d={svgPaths.p35adffe0} id="Vector" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.5" strokeWidth="2.5" />
                <path d="M3.25 1.25L19.25 17.25" id="Vector_2" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeOpacity="0.5" strokeWidth="2.5" />
              </g>
            </svg>
          </div>
        </div>
      </div>
      <p className="absolute font-['Mulish:SemiBold',sans-serif] font-semibold leading-[normal] left-[calc(40%+16.8px)] text-[20px] text-nowrap text-white top-[738px] pointer-events-none">Next</p>
      <div className="absolute h-0 left-[calc(60%+1.2px)] top-[751px] w-px pointer-events-none">
        <div className="absolute inset-[-7.36px_-100%_-7.36px_-636.4%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.36396 14.7279">
            <path d={svgPaths.p2dceadc0} fill="var(--stroke-0, white)" id="Line 1" />
          </svg>
        </div>
      </div>
      <div 
        className="absolute flex items-center left-[22px] top-[468px] cursor-pointer"
        onClick={() => setRememberMe(!rememberMe)}
      >
        <div className={`border border-solid rounded-[3px] size-[12px] flex items-center justify-center transition-colors ${rememberMe ? 'bg-[#5ab6a4] border-[#5ab6a4]' : 'border-[#cbcbcb]'}`}>
          {rememberMe && (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        <p className="font-['Mulish:Regular',sans-serif] font-normal leading-[normal] ml-[13px] text-[9px] text-black text-nowrap">Remember me</p>
      </div>
      <p 
        className="absolute font-['Mulish:Regular',sans-serif] font-normal leading-[normal] left-[calc(60%+65.2px)] text-[#5ab6a4] text-[9px] text-nowrap top-[468px] cursor-pointer hover:underline"
        onClick={onForgotPassword}
      >
        Forget password ?
      </p>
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
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[calc(20%+24.4px)] text-[#252525] text-[24px] text-nowrap top-[184px]">Welcome back</p>
      <p className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[calc(20%+22.4px)] text-[#252525] text-[14px] text-nowrap top-[217px]">sign in to access your account</p>
      <p className="absolute font-['Mulish:Regular',sans-serif] font-normal leading-[normal] left-[calc(20%+29.4px)] text-[13px] text-black text-nowrap top-[790px]">
        <span>{`New member `}</span>
        <span className="font-['Mulish:Medium',sans-serif] font-medium">?</span> <span className="font-['Mulish:Bold',sans-serif] font-bold text-[#5ab6a4] cursor-pointer hover:underline" onClick={onRegisterNow}>Register now</span>
      </p>
    </div>
  );
}