import { useEffect, useState } from 'react';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
} from '../constants/defaultData';
import { subscribeProfile } from '../services/profileService';
import { subscribePublicProjects } from '../services/projectsService';
import { subscribeSettings } from '../services/settingsService';
import { subscribeSkills } from '../services/skillsService';
import type { Profile, Project, Skill, WebsiteSettings } from '../types/portfolio';

export interface PortfolioDataState {
  profile: Profile;
  settings: WebsiteSettings;
  skills: Skill[];
  projects: Project[];
  loading: boolean;
  isSeededInDb: boolean;
}

export function usePortfolioData(): PortfolioDataState {
  const [dbProfile, setDbProfile] = useState<Profile | null>(null);
  const [dbSettings, setDbSettings] = useState<WebsiteSettings | null>(null);
  const [dbSkills, setDbSkills] = useState<Skill[]>([]);
  const [dbProjects, setDbProjects] = useState<Project[]>([]);
  const [loadedFlags, setLoadedFlags] = useState({
    profile: false,
    settings: false,
    skills: false,
    projects: false,
  });

  useEffect(() => {
    const unsubProfile = subscribeProfile((data) => {
      setDbProfile(data);
      setLoadedFlags((prev) => ({ ...prev, profile: true }));
    });
    const unsubSettings = subscribeSettings((data) => {
      setDbSettings(data);
      setLoadedFlags((prev) => ({ ...prev, settings: true }));
    });
    const unsubSkills = subscribeSkills((data) => {
      setDbSkills(data);
      setLoadedFlags((prev) => ({ ...prev, skills: true }));
    });
    const unsubProjects = subscribePublicProjects((data) => {
      setDbProjects(data);
      setLoadedFlags((prev) => ({ ...prev, projects: true }));
    });

    return () => {
      unsubProfile();
      unsubSettings();
      unsubSkills();
      unsubProjects();
    };
  }, []);

  const loading =
    !loadedFlags.profile || !loadedFlags.settings || !loadedFlags.skills || !loadedFlags.projects;

  const isSeededInDb = Boolean(dbSettings?.isInitialized);

  const profile: Profile = dbProfile || { ...DEFAULT_PROFILE, updatedAt: null };
  const settings: WebsiteSettings = dbSettings || { ...DEFAULT_SETTINGS, updatedAt: null };

  // Until admin signs in to initialize Firestore collections, render starter portfolio structure;
  // once initialized in Firestore, render strictly live database collections.
  const skills: Skill[] = isSeededInDb
    ? dbSkills
    : INITIAL_SKILLS.map((s) => ({ ...s, createdAt: null, updatedAt: null }));

  const projects: Project[] = isSeededInDb
    ? dbProjects
    : INITIAL_PROJECTS.map((p) => ({ ...p, createdAt: null, updatedAt: null }));

  return {
    profile,
    settings,
    skills,
    projects,
    loading,
    isSeededInDb,
  };
}
