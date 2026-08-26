import svgPaths from "./svg-463fdqsj7i";

interface IPhoneProps {
  onButtonClick?: () => void;
}

export default function IPhone({ onButtonClick }: IPhoneProps) {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 8">
      <p className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[18px] text-[#252525] text-[24px] text-nowrap top-[301px]">Welcome to PostureAware</p>
      <div 
        className="absolute left-[calc(60%+57.2px)] size-[50px] top-[700px] cursor-pointer"
        onClick={onButtonClick}
      >
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 50 50">
          <g id="Frame 4">
            <circle cx="25" cy="25" fill="var(--fill-0, black)" id="Ellipse 1" r="25" />
            <path d={svgPaths.p33943c00} fill="var(--stroke-0, white)" id="Line 1" />
          </g>
        </svg>
      </div>
    </div>
  );
}