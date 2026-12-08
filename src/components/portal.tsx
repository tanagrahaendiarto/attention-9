import Image from "next/image";
import flame from "@assets/03-api-kuning.png";
import mascot from "@assets/02-maskot-pose-hi.png";

export function Portal() {
  return (
    <div className="hero-art">
      <div className="portal-light" aria-hidden="true">
        <div className="portal-arch" />
        <svg className="portal-lines" viewBox="0 0 570 520" fill="none">
          <path d="M69 380C34 360 35 335 100 313m365 26c90 41 39 89-86 119-82 20-186 18-248 1m-34-11c-51-18-62-39-25-59" stroke="#F3A840" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M167 442c112 21 253-15 288-47M68 294c-22 7-38 19-43 29m488 86c20-10 32-22 35-35" stroke="#FBDB91" strokeOpacity=".38" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M85 141c7 15 7 15 22 22-15 7-15 7-22 22-7-15-7-15-22-22 15-7 15-7 22-22Zm405-41c3 9 6 12 15 15-9 3-12 6-15 15-3-9-6-12-15-15 9-3 12-6 15-15ZM487 246c4 10 7 13 17 17-10 4-13 7-17 17-4-10-7-13-17-17 10-4 13-7 17-17Z" fill="#FFE3A5" />
          <path d="M129 63h2m317-7h2m-46 20h2M46 224h2m477-42h2M124 249h2m335 64h2M108 421h2m420 21h2" stroke="#FFE3A5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      <Image className="hero-mascot" src={mascot} alt="Maskot Attention berambut biru menyapa di depan portal" sizes="(max-width: 599px) 205px, (max-width: 959px) 31vw, 362px" preload />
      <Image className="hero-flame" src={flame} alt="" sizes="(max-width: 599px) 52px, 86px" />
    </div>
  );
}
