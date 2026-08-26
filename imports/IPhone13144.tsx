import svgPaths from "./svg-hzc0ez340b";
import imgFrame390844CanvaPromptHealthcareAnalyticsIllustrationShowingPostureChartsAndGraphsOnMobileAppPhysiotherapistReviewingPostureDataProfessionalMedicalConsultationConceptM1 from "figma:asset/b01e1276db1df71067213a0142dfb8d1cbd8a7a3.png";

interface IPhoneProps {
  onButtonClick?: () => void;
}

export default function IPhone({ onButtonClick }: IPhoneProps) {
  return (
    <div className="bg-[#f9f6f0] overflow-clip relative rounded-[40px] size-full" data-name="iPhone 13 & 14 - 4">
      <div className="absolute font-['Mulish:ExtraBold',sans-serif] font-extrabold leading-[normal] left-[10px] text-[36px] text-black text-nowrap top-[521px]">
        <p className="mb-0">{`Track Progress `}</p>
        <p>{`& Get Expert Support`}</p>
      </div>
      <div className="absolute font-['Mulish:Light',sans-serif] font-light leading-[normal] left-[10px] text-[#929292] text-[16px] text-nowrap top-[611px]">
        <p className="mb-0">View posture history, health</p>
        <p>{` reports, and consult professionals`}</p>
      </div>
      <div className="absolute content-stretch flex gap-[3px] items-start left-[10px] top-[678px]">
        <div className="bg-[#67d4be] h-[6px] rounded-[10px] shrink-0 w-[13px]" />
        <div className="bg-[#67d4be] h-[6px] rounded-[10px] shrink-0 w-[13px]" />
        <div className="bg-[#5ab6a4] h-[6px] rounded-[10px] shrink-0 w-[16px]" />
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
      <div className="absolute h-[428px] left-[calc(20%-0.6px)] top-[81px] w-[240px]" data-name="Frame__390___844__Canva_Prompt___healthcare_analytics_illustration_showing_posture_charts_and_graphs_on_mobile_app__physiotherapist_reviewing_posture_data__professional_medical_consultation_concept__m 1">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={imgFrame390844CanvaPromptHealthcareAnalyticsIllustrationShowingPostureChartsAndGraphsOnMobileAppPhysiotherapistReviewingPostureDataProfessionalMedicalConsultationConceptM1} />
      </div>
    </div>
  );
}