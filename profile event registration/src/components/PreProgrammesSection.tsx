import { Scale, Heart, Cpu } from 'lucide-react';
import RadialOrbitalTimeline from '@/components/ui/radial-orbital-timeline';

export default function PreProgrammesSection() {
  const timelineData = [
    {
      id: 1,
      title: 'Law-Sphere',
      date: 'January 08',
      location: 'Ernakulam',
      content: 'An exclusive gathering for legal professionals, students, and educators to explore legal innovations, network with peers, and engage with experts.',
      category: 'Law',
      icon: Scale,
      relatedIds: [2, 3],
      registrationUrl: 'https://surveyheart.com/form/693af2d7cb8be254cee4e441',
    },
    {
      id: 2,
      title: 'Med-Sphere',
      date: 'December 21',
      location: 'Care Home, Calicut',
      content: 'A dynamic platform for healthcare professionals, students, and educators to discuss medical advancements, share knowledge, and build lasting connections.',
      category: 'Medical',
      icon: Heart,
      relatedIds: [1, 3],
      registrationUrl: 'https://surveyheart.com/form/6937e99dc426c75379786630',
      locationUrl: 'https://share.google/liWB7Vn70MiyvNDIy',
    },
    {
      id: 3,
      title: 'Tech-Sphere',
      date: 'December 28',
      location: 'Perinthalmanna',
      content: 'A cutting-edge event for tech professionals, students, and educators to explore technological innovations, collaborate on projects, and expand their network.',
      category: 'Technology',
      icon: Cpu,
      relatedIds: [1, 2],
      registrationUrl: 'https://surveyheart.com/form/693ad80ecb8be254cee28b76',
    },
  ];

  return (
    <section id="pre-programmes" className="relative">
      <RadialOrbitalTimeline timelineData={timelineData} />
    </section>
  );
}
