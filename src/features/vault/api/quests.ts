import { isDemo } from "./client";
import { demoRepository } from "./demoRepository";
import { supabaseRepository } from "./supabaseRepository";

export const quests = isDemo ? demoRepository : supabaseRepository;
