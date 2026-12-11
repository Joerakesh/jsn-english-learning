"use client";
import { useState, useEffect } from "react";
import axios from "axios";

import Hero from "@/components/homepage/Hero";
import AnnouncementMarquee from "@/components/homepage/AnnouncementMarquee";
import AnnouncementsGrid from "@/components/homepage/AnnouncementsGrid";
import StatsBar from "@/components/homepage/StatsBar";
import Features from "@/components/homepage/Features";
import FounderProfile from "@/components/homepage/FounderProfile";
import SuccessWall from "@/components/homepage/SuccessWall";
import SpotlightAnnouncements from "@/components/homepage/Spotlight";
import TextTestimonials from "@/components/homepage/TestimonialSlider";
import WelcomePoster from "@/components/homepage/WelcomePoster";

export default function HomePage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await axios.get("/api/announcements?active=true");
        setAnnouncements(res.data || []);
      } catch (error) {
        console.error("Failed to load announcements", error);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="flex flex-col bg-white">
      <WelcomePoster />
      <Hero />
      <AnnouncementMarquee announcements={announcements} />
      <StatsBar />
      <AnnouncementsGrid announcements={announcements} />
      <SpotlightAnnouncements />
      <TextTestimonials />
      <SuccessWall />
      <Features />
      <FounderProfile />
    </div>
  );
}
