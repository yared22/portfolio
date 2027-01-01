import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { ExternalLink, Github } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

gsap.registerPlugin(ScrollTrigger);

type Project = {
  title: string;
  description: string;
  images: string[];
  url?: string;
};

const projects: Project[] = [
  {
      title: 'Brana Printing and Packaging',
      description: 'A business e-commerce website designed to showcase and promote Brana printing and packaging products. Features an organized product catalog, category-based browsing, shopping cart functionality, and a direct order submission system through Telegram, making it easier for customers to explore products and place orders.',
    images: [
  '/projects/Brana_1.jpg',
  '/projects/Brana_2a.jpg',
  '/projects/Brana_2b.jpg',
  '/projects/Brana_3.jpg',
],
    url: 'https://brana.pro.et',
  },
   {
   title: "IT Service Desk",
description:
  "A multi-tenant ITSM portal that helps organizations manage support requests from intake through resolution. Requesters can submit and track tickets, while technicians coordinate service queues, client companies, users, and support groups. Role-based workspaces provide administrators and support teams with a clear view of the information and tools they need.",
    images: [
  '/projects/itsm1.jpg',
  '/projects/itsm2.jpg',
  '/projects/itsm3.jpg',
  '/projects/itsm4.jpg',
],
  },
  {
    title: 'Reporting Dashboard',
     description: 'An interactive data management and visualization platform designed to simplify reporting and data analysis. Features CSV data uploads, dynamic charts and visualizations, and an automated weekly reporting system to help users monitor performance and gain insights from their data.',
    images: [
  '/projects/mesmer1.jpg',
  '/projects/mesmer2.jpg',
  '/projects/memser3.jpg',
],
  },
  {
  title: 'EventEase Booking Platform',
  description: 'A full-stack, multi-role event management platform designed to simplify event planning and coordination. Enables users to book venues, connect with freelancers, manage event logistics, and oversee bookings through a centralized system.',
  images: [
  '/projects/eventease1.jpg',
  '/projects/eventease2.jpg',
  '/projects/eventease3.jpg',
],
  },
  {
  title: 'OfficeLink Booking Platform',
  description: 'A centralized workspace management platform designed to simplify the reservation of coworking spaces and meeting rooms. Allows users to browse available spaces, make reservations, and manage office amenities through an intuitive booking system.',
      images: [
  '/projects/officelink1.jpg',
  '/projects/officelink2.jpg',
  '/projects/officelink3.jpg',
],
  },
//   {
//     title: 'Portfolio CMS',
//     description: 'Content management system for portfolios with drag-and-drop builder and custom themes.',
//     tags: ['Next.js', 'Sanity', 'TypeScript', 'Vercel'],
//     images: [
//   '/projects/ecommerce-1.png',
//   '/projects/ecommerce-2.png',
//   '/projects/ecommerce-3.png',
// ],
//   },
];

const FADE_DURATION = 1000;

const ProjectImageCarousel = ({ project }: { project: Project }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [leavingImageIndex, setLeavingImageIndex] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const images = project.images;
  const containerRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const fadeTimeoutRef = useRef<number>();

  const goTo = useCallback(
    (nextIndex: number) => {
      const prevIndex = currentRef.current;
      if (prevIndex === nextIndex || images.length < 2) return;
      currentRef.current = nextIndex;
      setCurrentImageIndex(nextIndex);
      setLeavingImageIndex(prevIndex);
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = window.setTimeout(() => setLeavingImageIndex(null), FADE_DURATION);
    },
    [images.length]
  );

  const showPrev = () => goTo((currentRef.current - 1 + images.length) % images.length);
  const showNext = () => goTo((currentRef.current + 1) % images.length);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [images]);

  useEffect(() => {
    if (images.length < 2 || reducedMotion || !inView) return;

    let timeoutId: number;

    const scheduleNext = () => {
      const delay = 5000 + Math.random() * 4000;

      timeoutId = window.setTimeout(() => {
        const nextIndex = (currentRef.current + 1) % images.length;
        const preload = new Image();
        let advanced = false;
        const advance = () => {
          if (advanced) return;
          advanced = true;
          goTo(nextIndex);
          scheduleNext();
        };
        preload.onload = advance;
        preload.onerror = advance;
        preload.src = images[nextIndex];
        window.setTimeout(advance, 1500);
      }, delay);
    };

    scheduleNext();

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [images, reducedMotion, inView, goTo]);

  const currentImage = images[currentImageIndex];

  return (
    <div ref={containerRef} className="relative h-48 w-full overflow-hidden">
      {leavingImageIndex !== null && (
        <img
          src={images[leavingImageIndex]}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${
            reducedMotion ? '' : 'project-img-out'
          }`}
        />
      )}
      {currentImage && (
        <img
          key={currentImageIndex}
          src={currentImage}
          alt={`${project.title} screenshot showing the project interface and features`}
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${
            leavingImageIndex !== null && !reducedMotion ? 'project-img-in' : ''
          }`}
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent opacity-80 pointer-events-none" />
      {images.length > 1 && (
        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              showPrev();
            }}
            className="h-9 w-9 rounded-full border border-white/20 bg-black/30 text-white flex items-center justify-center text-base shadow-lg backdrop-blur-sm hover:bg-white/20 hover:scale-105 hover:-translate-x-0.5 transition-all"
            aria-label="Previous project image"
          >
            <span className="-mt-0.5">&lt;</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              showNext();
            }}
            className="h-9 w-9 rounded-full border border-white/20 bg-black/30 text-white flex items-center justify-center text-base shadow-lg backdrop-blur-sm hover:bg-white/20 hover:scale-105 hover:translate-x-0.5 transition-all"
            aria-label="Next project image"
          >
            <span className="-mt-0.5">&gt;</span>
          </button>
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const { ref, isVisible } = useScrollAnimation();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [animEnabled, setAnimEnabled] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAnimEnabled(desktop.matches && !reducedMotion.matches);
    update();
    desktop.addEventListener('change', update);
    reducedMotion.addEventListener('change', update);
    return () => {
      desktop.removeEventListener('change', update);
      reducedMotion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!animEnabled) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const cards = gsap.utils.toArray<HTMLElement>('.project-card', track);
    if (cards.length < 2) return;

    const slotWidth = cards[0].offsetWidth + 24;
    const distance = track.scrollWidth - track.clientWidth;
    if (distance <= 0) return;

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.to(track, { x: -distance, duration: 1 }, 0);
    tl.to(cards[0], { scale: 0.94, opacity: 0.25, duration: 1 }, 0);

    const MIN_VIEWPORT_GAP = 48;

    const getStart = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const sectionRect = section.getBoundingClientRect();
      const sectionTop = scrollY + sectionRect.top;

      const sectionStyles = getComputedStyle(section);
      const paddingTop = parseFloat(sectionStyles.paddingTop) || 0;
      const paddingBottom = parseFloat(sectionStyles.paddingBottom) || 0;
      const contentHeight = section.offsetHeight - paddingTop - paddingBottom;
      const contentTop = sectionTop + paddingTop;

      if (contentHeight + MIN_VIEWPORT_GAP * 2 <= viewportHeight) {
        return contentTop - (viewportHeight - contentHeight) / 2;
      }

      const trackRect = track.getBoundingClientRect();
      const trackTop = scrollY + trackRect.top;
      const trackHeight = track.offsetHeight;

      return trackTop - (viewportHeight - trackHeight) / 2;
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: getStart,
      end: `+=${Math.max(1100, Math.ceil(distance / slotWidth) * 1100)}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      animation: tl,
    });

    const refreshOnLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', refreshOnLoad);

    return () => {
      window.removeEventListener('load', refreshOnLoad);
      trigger.kill();
      gsap.set(track, { clearProps: 'x' });
      gsap.set(cards[0], { clearProps: 'scale,opacity' });
    };
  }, [animEnabled]);

  return (
    <section id="projects" ref={sectionRef} className="py-20 md:py-32" aria-labelledby="projects-heading">
      <div className="container mx-auto px-4">
        <div 
          ref={ref}
          className={`transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <h2 id="projects-heading" className="text-3xl md:text-4xl font-bold mb-12 text-center bg-clip-text text-transparent bg-hero-gradient">
            Featured Projects
          </h2>
          
          <div className="max-w-7xl mx-auto">
            <div className={animEnabled ? 'overflow-hidden' : undefined}>
              <div
                ref={trackRef}
                className={
                  animEnabled
                    ? 'flex flex-col md:grid md:grid-cols-2 lg:flex lg:flex-row gap-6'
                    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                }
              >
            {projects.map((project, index) => {
              const card = (
              <Card 
                className={`overflow-hidden group hover:border-primary/50 transition-all duration-300 bg-card/50 backdrop-blur h-full ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                } ${project.url ? 'cursor-pointer' : ''}`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <ProjectImageCarousel project={project} />

                <div className="p-6">
                  <h3 className="font-semibold text-xl mb-2">{project.title}</h3>
                  <p className="text-muted-foreground mb-4 text-sm">
                    {project.description}
                  </p>
                  
{/*                   
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Github className="h-4 w-4" />
                      Code
                    </Button>
                  </div> */}
                </div>
              </Card>
              );

              return (
                <div
                  key={project.title}
                  className={`project-card ${animEnabled ? 'lg:flex-none lg:w-[calc((100%-3rem)/3)]' : ''}`}
                >
                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${project.title}`}
                      className="block h-full"
                    >
                      {card}
                    </a>
                  ) : (
                    card
                  )}
                </div>
              );
            })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
