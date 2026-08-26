import svgPaths from "./svg-n0atx6y9es";

function Frame() {
  return (
    <div className="absolute left-[calc(60%+57.2px)] size-[50px] top-[700px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 50 50">
        <g id="Frame 5">
          <circle cx="25" cy="25" fill="var(--fill-0, black)" id="Ellipse 1" r="25" />
          <path d={svgPaths.p33943c00} fill="var(--stroke-0, white)" id="Line 1" />
        </g>
      </svg>
    </div>
  );
}

export default function IPhone() {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 8">
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[36px] text-[#252525] text-[24px] text-nowrap top-[371px]">Welcome to Posture Aware</p>
      <Frame />
      <p className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[40px] text-[#929292] text-[16px] text-nowrap top-[401px]">Your Smart Companion for Healthy Posture</p>
    </div>
  );
}