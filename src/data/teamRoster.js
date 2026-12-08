import { INITIAL_EDC_DATA } from './edcData';
import { isFormerMember, isPastVolunteerMember } from '../lib/supabase';

const core = [
  ['Rajib Karmakar', '4th', 'CSE'], ['Supravat Paul', '4th', 'CSE'],
  ['Tirtha Shankar Khan', '4th', 'CSE'], ['Avinaba Mitra', '3rd', 'CSE'],
  ['Arva Jatin', '3rd', 'CSE'], ['Ankur Pal', '3rd', 'CSE'],
  ['Kuntal Mondal', '3rd', 'ME'], ['Khushi Kumari', '3rd', 'CSE'],
  ['Abhinav S', '3rd', 'CSE', 'assets/images/abhinav-s.jpg'], ['Alka Jha', '3rd', 'CSE'],
  ['Navneet Singh', '3rd', 'CSE'], ['Aritroy Kundu', '3rd', 'CSE'],
];
const volunteers = [
  ['Surojit Roy', '3rd', 'CSE'],
  ['Shadma Yunus', '3rd', 'CSE'],
  ['Akash Roy', '3rd', 'CSE'],
  ['Rittik Singh', '3rd', 'CSE'],
  ['Kaustav Nath', '3rd', 'CSE'],
  ['Sudip Pal', '2nd', 'CSE'],
  ['Avnish Kumar', '2nd', 'CS'],
  ['Nitika Kumari', '2nd', 'CS'],
  ['Khushi Srivastav', '2nd', 'CS'],
  ['Anushree Jana', '2nd', 'CS'],
  ['Rahul Mondal', '2nd', 'CS'],
];

const nameKey = name => name?.trim().toLowerCase().replace(/^supravat pal$/, 'supravat paul');
const profiles = new Map(INITIAL_EDC_DATA.coreMembers.map(member => [nameKey(member.name), member]));

function rosterEntry([name, year, department, photo], teamGroup) {
  const profile = profiles.get(nameKey(name));
  return {
    ...profile,
    ...(photo && { photo }),
    id: profile?.id || `roster-${name.toLowerCase().replaceAll(' ', '-')}`,
    name,
    year: `${year} year`,
    department,
    role: teamGroup === 'core' ? 'Core Member' : 'Volunteer',
    designation: teamGroup === 'core' ? 'Core Member' : 'Volunteer',
    category: teamGroup,
    teamGroup,
    ...(name === 'Rajib Karmakar' && { teamLead: true }),
    ...(name === 'Shruti Biswas' && { leadDeveloper: true, role: 'Lead Developer' }),
  };
}

export const DEFAULT_TEAM_ROSTER = [
  ...core.map(entry => rosterEntry(entry, 'core')),
  rosterEntry(['Shruti Biswas', '2nd', 'CSE'], 'core'),
  ...volunteers.map(entry => rosterEntry(entry, 'volunteer')),
];

const defaultsByName = new Map(DEFAULT_TEAM_ROSTER.map(member => [nameKey(member.name), member]));

export function normalizeTeamRoster(stored) {
  if (!Array.isArray(stored)) return DEFAULT_TEAM_ROSTER;
  return stored.filter(member => member?.name && !isPastVolunteerMember(member)).map(member => {
    const fallback = defaultsByName.get(nameKey(member.name));
    const labels = `${member.category || ''} ${member.role || ''} ${member.designation || ''}`;
    const legacyGroup = /\bvolunteer\b/i.test(labels) ? 'volunteer' :
      /\b(core|permanent|lead developer)\b/i.test(labels) ? 'core' : undefined;
    return {
      ...fallback,
      ...member,
      ...(fallback?.id === 'roster-abhinav-s' && !member.photo && { photo: fallback.photo }),
      teamGroup: member.teamGroup ||
        (isFormerMember(member) ? legacyGroup : fallback?.teamGroup || legacyGroup),
    };
  });
}

export function isFormerCoreMember(member) {
  return member.teamGroup === 'core' && isFormerMember(member);
}

export function memberStudy(member) {
  return [member.year?.replace(/^(\d+(?:st|nd|rd|th))$/i, '$1 year'), member.department].filter(Boolean).join(' · ');
}
