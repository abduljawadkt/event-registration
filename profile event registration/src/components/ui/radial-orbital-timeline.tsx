import { useState, useEffect, useRef } from "react";
import { ArrowRight, Calendar, Fingerprint, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TimelineItem {
  id: number;
  title: string;
  date: string;
  content: string;
  category: string;
  icon: React.ElementType;
  relatedIds: number[];
  location: string;
  registrationUrl?: string;
  locationUrl?: string;
}

interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
}

export default function RadialOrbitalTimeline({
  timelineData,
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>(
    {}
  );
  const [viewMode] = useState<"orbital">("orbital");
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [centerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((key) => {
        if (parseInt(key) !== id) {
          newState[parseInt(key)] = false;
        }
      });

      newState[id] = !prev[id];

      if (!prev[id]) {
        setActiveNodeId(id);
        setAutoRotate(false);

        const relatedItems = getRelatedItems(id);
        const newPulseEffect: Record<number, boolean> = {};
        relatedItems.forEach((relId) => {
          newPulseEffect[relId] = true;
        });
        setPulseEffect(newPulseEffect);

        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
        setPulseEffect({});
      }

      return newState;
    });
  };

  useEffect(() => {
    let rotationTimer: NodeJS.Timeout;

    if (autoRotate && viewMode === "orbital") {
      rotationTimer = setInterval(() => {
        setRotationAngle((prev) => {
          const newAngle = (prev + 0.3) % 360;
          return Number(newAngle.toFixed(3));
        });
      }, 50);
    }

    return () => {
      if (rotationTimer) {
        clearInterval(rotationTimer);
      }
    };
  }, [autoRotate, viewMode]);

  const centerViewOnNode = (nodeId: number) => {
    if (viewMode !== "orbital" || !nodeRefs.current[nodeId]) return;

    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
    const totalNodes = timelineData.length;
    const targetAngle = (nodeIndex / totalNodes) * 360;

    setRotationAngle(270 - targetAngle);
  };

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const isMobile = window.innerWidth < 768;
    const radius = isMobile ? 120 : 200;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + centerOffset.x;
    const y = radius * Math.sin(radian) + centerOffset.y;

    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(
      0.4,
      Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2))
    );

    return { x, y, angle, zIndex, opacity };
  };

  const getRelatedItems = (itemId: number): number[] => {
    const currentItem = timelineData.find((item) => item.id === itemId);
    return currentItem ? currentItem.relatedIds : [];
  };

  const isRelatedToActive = (itemId: number): boolean => {
    if (!activeNodeId) return false;
    const relatedItems = getRelatedItems(activeNodeId);
    return relatedItems.includes(itemId);
  };

  const scrollToRegistration = () => {
    const element = document.querySelector('#registration');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center bg-black overflow-hidden py-8 px-4"
      ref={containerRef}
      onClick={handleContainerClick}
    >
      <div className="text-center mb-8 md:mb-4 z-20 relative pointer-events-none">
        <h2 className="text-3xl md:text-5xl font-bold gradient-text mb-2">Pre-Programmes</h2>
        <p className="text-white/60 text-sm md:text-base">Click on any programme to know more</p>
      </div>
      <div className="relative w-full max-w-4xl h-[600px] md:h-[700px] flex items-center justify-center">
        <div
          className="absolute w-full h-full flex items-center justify-center"
          ref={orbitRef}
          style={{
            perspective: "1000px",
            transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
          }}
        >
          <div className="absolute w-16 h-16 rounded-full bg-gradient-to-br from-red-600 via-red-500 to-rose-600 animate-pulse flex items-center justify-center z-10 shadow-lg shadow-red-500/50">
            <div className="absolute w-20 h-20 rounded-full border border-red-400/30 animate-ping opacity-70"></div>
            <div
              className="absolute w-24 h-24 rounded-full border border-red-400/20 animate-ping opacity-50"
              style={{ animationDelay: "0.5s" }}
            ></div>
            <div className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center">
              <Fingerprint className="w-6 h-6 text-red-600" strokeWidth={2.5} />
            </div>
          </div>

          <div className="absolute w-96 h-96 rounded-full border border-white/10"></div>

          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length);
            const isExpanded = expandedItems[item.id];
            const isRelated = isRelatedToActive(item.id);
            const isPulsing = pulseEffect[item.id];
            const Icon = item.icon;

            const nodeStyle = {
              transform: `translate(${position.x}px, ${position.y}px)`,
              zIndex: isExpanded ? 200 : position.zIndex,
              opacity: isExpanded ? 1 : position.opacity,
            };

            return (
              <div
                key={item.id}
                ref={(el) => (nodeRefs.current[item.id] = el)}
                className="absolute transition-all duration-700 cursor-pointer"
                style={nodeStyle}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
              >
                <div
                  className={`absolute rounded-full -inset-1 ${
                    isPulsing ? "animate-pulse duration-1000" : ""
                  }`}
                  style={{
                    background: `radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)`,
                    width: `50px`,
                    height: `50px`,
                    left: `-5px`,
                    top: `-5px`,
                  }}
                ></div>

                <div
                  className={`
                  w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center
                  ${
                    isExpanded
                      ? "bg-white text-black"
                      : isRelated
                      ? "bg-white/50 text-black"
                      : "bg-black text-white"
                  }
                  border-2
                  ${
                    isExpanded
                      ? "border-white shadow-lg shadow-white/30"
                      : isRelated
                      ? "border-white animate-pulse"
                      : "border-white/40"
                  }
                  transition-all duration-300 transform
                  ${isExpanded ? "scale-125 md:scale-150" : ""}
                `}
                >
                  <Icon size={16} className="md:w-5 md:h-5" />
                </div>

                <div
                  className={`
                  absolute top-12 md:top-14 whitespace-nowrap
                  text-xs md:text-sm font-semibold tracking-wider
                  transition-all duration-300
                  ${isExpanded ? "text-white scale-110 md:scale-125" : "text-white/70"}
                `}
                >
                  {item.title}
                </div>

                <div
                  className={`
                  absolute top-16 md:top-20 whitespace-nowrap
                  text-[10px] md:text-xs font-medium
                  transition-all duration-300 flex items-center gap-1
                  ${isExpanded ? "opacity-0" : "text-electric-teal"}
                `}
                >
                  <Calendar size={10} className="md:w-3 md:h-3" />
                  {item.date}
                </div>

                {isExpanded && (
                  <Card className="absolute top-20 md:top-24 left-1/2 -translate-x-1/2 w-72 md:w-80 bg-black/95 backdrop-blur-lg border-white/30 shadow-xl shadow-white/10 overflow-visible">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-white/50"></div>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base md:text-lg text-white flex items-center justify-between">
                        {item.title}
                        <span className="text-xs md:text-sm font-mono text-electric-teal flex items-center gap-1">
                          <Calendar size={12} className="md:w-4 md:h-4" />
                          {item.date}
                        </span>
                      </CardTitle>
                      <p className="text-xs text-white/60">{item.location}</p>
                    </CardHeader>
                    <CardContent className="text-xs md:text-sm text-white/80 space-y-4">
                      <p className="leading-relaxed">{item.content}</p>

                      <div className="space-y-2">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.registrationUrl) {
                              window.open(item.registrationUrl, '_blank', 'noopener,noreferrer');
                            }
                          }}
                          className="w-full bg-gradient-to-r from-electric-teal to-blue-500 hover:from-electric-teal/80 hover:to-blue-500/80 text-white font-semibold py-2 md:py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-electric-teal/50"
                        >
                          Register Now
                        </Button>

                        {item.locationUrl && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(item.locationUrl, '_blank', 'noopener,noreferrer');
                            }}
                            variant="outline"
                            className="w-full border-electric-teal/40 bg-electric-teal/10 hover:bg-electric-teal/20 text-electric-teal font-semibold py-2 md:py-3 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                          >
                            <MapPin size={16} />
                            View Location
                          </Button>
                        )}
                      </div>

                      {item.relatedIds.length > 0 && (
                        <div className="pt-3 border-t border-white/10">
                          <h4 className="text-xs uppercase tracking-wider font-medium text-white/70 mb-2">
                            Other Programmes
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {item.relatedIds.map((relatedId) => {
                              const relatedItem = timelineData.find(
                                (i) => i.id === relatedId
                              );
                              return (
                                <Button
                                  key={relatedId}
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center h-7 px-3 py-0 text-xs rounded-md border-white/20 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleItem(relatedId);
                                  }}
                                >
                                  {relatedItem?.title}
                                  <ArrowRight
                                    size={10}
                                    className="ml-1 text-white/60"
                                  />
                                </Button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
