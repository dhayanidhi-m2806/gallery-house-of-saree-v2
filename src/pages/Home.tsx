import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bridal } from '../sections/Bridal';
import { Fletting } from '../sections/Fletting';
import { Hero } from '../sections/Hero';
import { MuseFilm } from '../sections/MuseFilm';
import { MuseReels } from '../sections/MuseReels';
import { PickASilk } from '../sections/PickASilk';
import { Rack } from '../sections/Rack';
import { SixMoods } from '../sections/SixMoods';
import { TryTheLook } from '../sections/TryTheLook';
import { Visit } from '../sections/Visit';
import { STORE } from '../data/store';

export default function Home() {
  const { state } = useLocation();
  useEffect(() => {
    document.title = `${STORE.fullName} — Kanchipuram silk sarees in Hope College, Coimbatore`;
    const id = (state as { scrollTo?: string } | null)?.scrollTo;
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior }));
  }, [state]);

  return (
    <>
      <Hero />
      <SixMoods />
      <TryTheLook />
      <PickASilk />
      <Rack />
      <MuseFilm />
      <MuseReels />
      <Bridal />
      <Fletting />
      <Visit />
    </>
  );
}
