import svgPaths from "./svg-jug8x6f3dt";
import imgUntitledDesignRemovebgPreview21 from "figma:asset/05da29b4373122ce023219e1e17b8a540a654589.png";

interface IPhoneProps {
  onButtonClick?: () => void;
}

export default function IPhone({ onButtonClick }: IPhoneProps) {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 2">
      <div className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[10px] text-[36px] text-black text-nowrap top-[521px]">
        <p className="mb-0">{`Monitor Your `}</p>
        <p>Posture in Real Time</p>
      </div>
      <p className="absolute font-['Mulish:Light',sans-serif] font-light h-[35px] leading-[normal] left-[10px] text-[#929292] text-[16px] top-[609px] w-[355px]">Live sitting posture detection using smart sensors</p>
      <div className="absolute content-stretch flex gap-[3px] items-start left-[10px] top-[679px]">
        <div className="bg-[#5ab6a4] h-[6px] rounded-[10px] shrink-0 w-[16px]" />
        <div className="bg-[#67d4be] h-[6px] rounded-[10px] shrink-0 w-[13px]" />
        <div className="bg-[#67d4be] h-[6px] rounded-[10px] shrink-0 w-[13px]" />
      </div>
      <div 
        className="absolute left-[calc(60%+48.2px)] size-[50px] top-[678px] cursor-pointer"
        onClick={onButtonClick}
      >
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 50 50">
          <g id="Frame 4">
            <circle cx="25" cy="25" fill="var(--fill-0, black)" id="Ellipse 1" r="25" />
            <path d={svgPaths.p33943c00} fill="var(--stroke-0, white)" id="Line 1" />
          </g>
        </svg>
      </div>
      <div className="absolute h-[486px] left-[60px] top-[28px] w-[272px]" data-name="Untitled_design-removebg-preview (2) 1">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={imgUntitledDesignRemovebgPreview21} />
      </div>
    </div>
  );
}