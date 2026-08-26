import svgPaths from "./svg-jlmwl6fhmj";
import clsx from "clsx";
import { useState } from "react";

type WrapperProps = {
  additionalClassNames?: string;
};

function Wrapper({ children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <div className={clsx("absolute left-[calc(80%+25.6px)] size-[24px]", additionalClassNames)}>
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        {children}
      </svg>
    </div>
  );
}

interface IPhoneProps {
  onButtonClick?: () => void;
  onLoginClick?: () => void;
}

export default function IPhone({ onButtonClick, onLoginClick }: IPhoneProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = () => {
    if (fullName && email && phone && password && agreeToTerms) {
      console.log("Register:", { fullName, email, phone, password });
      if (onButtonClick) onButtonClick();
    }
  };

  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 6">
      <Wrapper additionalClassNames="top-[264px]">
        <g id="ep:user">
          <path d={svgPaths.p9e4b580} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector" />
        </g>
      </Wrapper>
      <input
        type="text"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Full name"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[251px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone number"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[371px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <Wrapper additionalClassNames="top-[324px]">
        <g id="ic:outline-email">
          <path d={svgPaths.p1ecc0980} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector" />
        </g>
      </Wrapper>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Valid email"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[311px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <input
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Strong password"
        className="absolute bg-[rgba(196,196,196,0.2)] h-[50px] left-[20px] rounded-[10px] top-[431px] w-[350px] px-[27px] font-['Mulish:Regular',sans-serif] text-[14px] text-black outline-none focus:ring-2 focus:ring-[#5ab6a4]"
      />
      <div
        className="absolute left-[calc(80%+25.6px)] overflow-clip size-[24px] top-[444px] cursor-pointer z-10"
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
      <div className="absolute left-[calc(80%+25.6px)] overflow-clip size-[24px] top-[384px]" data-name="bi:phone">
        <div className="absolute inset-[0_18.75%]" data-name="Group">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 15 24">
            <g id="Group">
              <path d={svgPaths.p3a22a100} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector" />
              <path d={svgPaths.p62cc630} fill="var(--fill-0, black)" fillOpacity="0.5" id="Vector_2" />
            </g>
          </svg>
        </div>
      </div>
      <div
        className="absolute flex items-center left-[20px] top-[499px] cursor-pointer"
        onClick={() => setAgreeToTerms(!agreeToTerms)}
      >
        <div
          className={`border border-solid rounded-[3px] size-[12px] flex items-center justify-center transition-colors ${
            agreeToTerms ? "bg-[#5ab6a4] border-[#5ab6a4]" : "border-[#cbcbcb]"
          }`}
        >
          {agreeToTerms && (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <p className="font-['Mulish:Medium',sans-serif] font-['Mulish:Regular',sans-serif] font-medium font-normal leading-[normal] ml-[16px] text-[9px] text-black text-nowrap">
          <span>{`By checking the box you agree to our `}</span>
          <span className="text-[#5ab6a4]">Terms</span>
          <span>{` and `}</span>
          <span className="text-[#5ab6a4]">Conditions</span>
        </p>
      </div>
      <p className="absolute font-['Mulish:Medium',sans-serif] font-medium leading-[normal] left-[calc(20%+32.4px)] text-[13px] text-black text-nowrap top-[791px]">
        <span>{`Already a member? `}</span>
        <span className="text-[#5ab6a4] cursor-pointer hover:underline" onClick={onLoginClick}>Login in</span>
      </p>
      <div
        className="absolute bg-[#5ab6a4] h-[50px] left-[20px] rounded-[10px] top-[726px] w-[350px] cursor-pointer hover:bg-[#4a9d8e] transition-colors"
        onClick={handleSubmit}
      />
      <p className="absolute font-['Mulish:SemiBold',sans-serif] font-semibold leading-[normal] left-[calc(40%+16.8px)] text-[20px] text-nowrap text-white top-[738px] pointer-events-none">Next</p>
      <div className="absolute h-0 left-[calc(60%+1.2px)] top-[751px] w-px pointer-events-none">
        <div className="absolute inset-[-7.36px_-100%_-7.36px_-636.4%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 8.36396 14.7279">
            <path d={svgPaths.p2dceadc0} fill="var(--stroke-0, white)" id="Line 1" />
          </svg>
        </div>
      </div>
      <div className="absolute h-[251px] left-[calc(20%-2.6px)] top-[42px] w-[321px]" data-name="undraw_adventure_map_hnin 2">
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
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[calc(20%+12.4px)] text-[#252525] text-[36px] text-nowrap top-[159px]">Get Started</p>
      <p className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[calc(20%+23.4px)] text-[#252525] text-[14px] text-nowrap top-[211px]">by creating a free account.</p>
    </div>
  );
}