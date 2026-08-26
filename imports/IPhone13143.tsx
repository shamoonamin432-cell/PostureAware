import svgPaths from "./svg-8djp7s64r0";
import img390844CanvaPromptPersonSittingOnAnErgonomicOfficeChairWithCorrectPostureStraightSpineAlignmentSubtlyHighlightedPostureMonitoringConceptProfessionalHealthcareIllustratio1 from "figma:asset/70fef113eea0dc64f75ca7ccc7f23a47d5ee2021.png";

interface IPhoneProps {
  onButtonClick?: () => void;
}

export default function IPhone({ onButtonClick }: IPhoneProps) {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 3">
      <div className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[10px] text-[36px] text-black text-nowrap top-[521px]">
        <p className="mb-0">{`Get Instant `}</p>
        <p>Posture Alerts</p>
      </div>
      <div className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[10px] text-[#929292] text-[16px] text-nowrap top-[611px]">
        <p className="mb-0">{`Receive timely alerts to correct poor `}</p>
        <p>sitting habits</p>
      </div>
      <div className="absolute content-stretch flex gap-[3px] items-start left-[10px] top-[678px]">
        <div className="bg-[#67d4be] h-[6px] rounded-[10px] shrink-0 w-[13px]" />
        <div className="bg-[#5ab6a4] h-[6px] rounded-[10px] shrink-0 w-[16px]" />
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
      <div className="absolute h-[452px] left-[calc(20%+1.4px)] top-[26px] w-[253px]" data-name="390___844__Canva_Prompt___person_sitting_on_an_ergonomic_office_chair_with_correct_posture__straight_spine_alignment_subtly_highlighted__posture_monitoring_concept__professional_healthcare_illustratio 1">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={img390844CanvaPromptPersonSittingOnAnErgonomicOfficeChairWithCorrectPostureStraightSpineAlignmentSubtlyHighlightedPostureMonitoringConceptProfessionalHealthcareIllustratio1} />
      </div>
    </div>
  );
}