interface IDCardVisualProps {
  name: string;
  registrationId?: string;
  onImageLoad?: () => void;
}

export default function IDCardVisual({ name, registrationId, onImageLoad }: IDCardVisualProps) {
  const last4Digits = registrationId ? registrationId.slice(-4) : '';
  return (
    <div className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-electric-teal via-subtle-magenta to-electric-teal rounded-xl blur opacity-30 animate-pulse"></div>

      <div className="relative w-full max-w-2xl mx-auto shadow-2xl rounded-lg">
        <div
          id="id-card-capture"
          className="relative w-full"
          style={{ fontFamily: "'Montserrat', 'Inter', sans-serif" }}
        >
          <img
            src="/pictest.png"
            alt="ID Card Template"
            className="w-full h-auto block"
            onLoad={onImageLoad}
          />

          <div
            className="absolute flex flex-col"
            style={{
              top: 'calc(60.3% + 1.5%)',
              left: 'calc(35.8% - 3.5%)',
              width: '25.6%',
              height: '7.5%',
              backgroundColor: 'transparent',
            }}
          >
            <h2
              className="text-white font-bold uppercase break-words line-clamp-2 text-left"
              style={{
                fontFamily: "'Montserrat', 'Inter', sans-serif",
                fontSize: 'clamp(8px, 2.2vw, 18px)',
                lineHeight: '1.1',
                wordBreak: 'break-word',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {name}
            </h2>
            {last4Digits && (
              <p
                className="text-white font-thin text-left mt-0.5"
                style={{
                  fontFamily: "'Montserrat', 'Inter', sans-serif",
                  fontSize: 'clamp(6px, 1.2vw, 10px)',
                  lineHeight: '1',
                  opacity: '0.8',
                }}
              >
                ID: {last4Digits}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
