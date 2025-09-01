// positions.ts
export type SportType =
  | 'Basketball'
  | 'Football'
  | 'Flag Football'
  | 'Soccer'
  | 'Baseball'
  | 'Hockey'
  | 'Volleyball'
  | 'Tennis';

export type PositionOption = {
  code: string;
  name: string;
  group?: 'Offense' | 'Defense' | 'Special Teams' | 'General' | 'Midfield' | 'Attack';
};

type PositionGroups = { group?: PositionOption['group']; positions: PositionOption[] }[];

export const SPORT_POSITIONS: Record<SportType, PositionGroups> = {
  Basketball: [
    {
      group: 'General',
      positions: [
        { code: 'PG', name: 'Point Guard' },
        { code: 'SG', name: 'Shooting Guard' },
        { code: 'SF', name: 'Small Forward' },
        { code: 'PF', name: 'Power Forward' },
        { code: 'C',  name: 'Center' },
        // Optional modern roles:
        { code: 'G',  name: 'Guard' },
        { code: 'F',  name: 'Forward' },
        { code: 'GF', name: 'Guard/Forward' },
        { code: 'FC', name: 'Forward/Center' },
      ],
    },
  ],

  Football: [
    {
      group: 'Offense',
      positions: [
        { code: 'QB',  name: 'Quarterback' },
        { code: 'RB',  name: 'Running Back' },
        { code: 'HB',  name: 'Halfback' },
        { code: 'FB',  name: 'Fullback' },
        { code: 'WR',  name: 'Wide Receiver' },
        { code: 'SLWR',name: 'Slot Receiver' },
        { code: 'TE',  name: 'Tight End' },
        { code: 'LT',  name: 'Left Tackle' },
        { code: 'LG',  name: 'Left Guard' },
        { code: 'C',   name: 'Center' },
        { code: 'RG',  name: 'Right Guard' },
        { code: 'RT',  name: 'Right Tackle' },
      ],
    },
    {
      group: 'Defense',
      positions: [
        { code: 'DE',  name: 'Defensive End' },
        { code: 'DT',  name: 'Defensive Tackle' },
        { code: 'NT',  name: 'Nose Tackle' },
        { code: 'OLB', name: 'Outside Linebacker' },
        { code: 'MLB', name: 'Middle Linebacker' },
        { code: 'ILB', name: 'Inside Linebacker' },
        { code: 'CB',  name: 'Cornerback' },
        { code: 'FS',  name: 'Free Safety' },
        { code: 'SS',  name: 'Strong Safety' },
        { code: 'NB',  name: 'Nickel Back' },
        { code: 'DB',  name: 'Defensive Back' },
      ],
    },
    {
      group: 'Special Teams',
      positions: [
        { code: 'K',   name: 'Kicker' },
        { code: 'P',   name: 'Punter' },
        { code: 'LS',  name: 'Long Snapper' },
        { code: 'H',   name: 'Holder' },
        { code: 'KR',  name: 'Kick Returner' },
        { code: 'PR',  name: 'Punt Returner' },
        { code: 'GUN', name: 'Gunner' },
        { code: 'KOS', name: 'Kickoff Specialist' },
      ],
    },
  ],

  'Flag Football': [
    {
      group: 'Offense',
      positions: [
        { code: 'QB',  name: 'Quarterback' },
        { code: 'RB',  name: 'Running Back' },
        { code: 'WR',  name: 'Wide Receiver' },
        { code: 'SLWR',name: 'Slot Receiver' },
        { code: 'C',   name: 'Center' },
        { code: 'TE',  name: 'Tight End' }, // optional in some leagues
      ],
    },
    {
      group: 'Defense',
      positions: [
        { code: 'R',   name: 'Rusher/Blitzer' },
        { code: 'CB',  name: 'Cornerback' },
        { code: 'S',   name: 'Safety' },
        { code: 'FS',  name: 'Free Safety' },
        { code: 'SS',  name: 'Strong Safety' },
        { code: 'LB',  name: 'Linebacker' },
      ],
    },
    // Special teams often not used in flag; omit or add if your rules include returns/kicks.
  ],

  Soccer: [
    {
      group: 'General',
      positions: [
        { code: 'GK',  name: 'Goalkeeper' },
      ],
    },
    {
      group: 'Defense',
      positions: [
        { code: 'RB',  name: 'Right Back' },
        { code: 'LB',  name: 'Left Back' },
        { code: 'CB',  name: 'Center Back' },
        { code: 'RCB', name: 'Right Center Back' },
        { code: 'LCB', name: 'Left Center Back' },
        { code: 'RWB', name: 'Right Wing Back' },
        { code: 'LWB', name: 'Left Wing Back' },
        { code: 'SW',  name: 'Sweeper' },
      ],
    },
    {
      group: 'Midfield',
      positions: [
        { code: 'DM',  name: 'Defensive Midfielder (CDM)' },
        { code: 'CM',  name: 'Central Midfielder' },
        { code: 'AM',  name: 'Attacking Midfielder (CAM)' },
        { code: 'RM',  name: 'Right Midfielder' },
        { code: 'LM',  name: 'Left Midfielder' },
        { code: 'RW',  name: 'Right Winger' },
        { code: 'LW',  name: 'Left Winger' },
      ],
    },
    {
      group: 'Attack',
      positions: [
        { code: 'ST',  name: 'Striker' },
        { code: 'CF',  name: 'Center Forward' },
        { code: 'SS',  name: 'Second Striker' },
      ],
    },
  ],

  Baseball: [
    {
      group: 'General',
      positions: [
        { code: 'P',   name: 'Pitcher' },
        { code: 'SP',  name: 'Starting Pitcher' },
        { code: 'RP',  name: 'Relief Pitcher' },
        { code: 'CL',  name: 'Closer' },
        { code: 'C',   name: 'Catcher' },
        { code: '1B',  name: 'First Base' },
        { code: '2B',  name: 'Second Base' },
        { code: '3B',  name: 'Third Base' },
        { code: 'SS',  name: 'Shortstop' },
        { code: 'LF',  name: 'Left Field' },
        { code: 'CF',  name: 'Center Field' },
        { code: 'RF',  name: 'Right Field' },
        { code: 'DH',  name: 'Designated Hitter' },
        { code: 'PH',  name: 'Pinch Hitter' },
        { code: 'PR',  name: 'Pinch Runner' },
      ],
    },
  ],

  Hockey: [
    {
      group: 'General',
      positions: [
        { code: 'G',   name: 'Goaltender' },
        { code: 'LD',  name: 'Left Defenseman' },
        { code: 'RD',  name: 'Right Defenseman' },
        { code: 'D',   name: 'Defense (Either Side)' },
        { code: 'C',   name: 'Center' },
        { code: 'LW',  name: 'Left Wing' },
        { code: 'RW',  name: 'Right Wing' },
      ],
    },
  ],

  Volleyball: [
    {
      group: 'General',
      positions: [
        { code: 'S',   name: 'Setter' },
        { code: 'OH',  name: 'Outside Hitter' },
        { code: 'OPP', name: 'Opposite Hitter (Right Side)' },
        { code: 'MB',  name: 'Middle Blocker' },
        { code: 'L',   name: 'Libero' },
        { code: 'DS',  name: 'Defensive Specialist' },
        { code: 'SS',  name: 'Serving Specialist' },
      ],
    },
  ],

  Tennis: [
    {
      group: 'General',
      positions: [
        // Tennis does not use fixed field positions.
        // These options help roster & lineup selection contexts.
        { code: 'SGL',   name: 'Singles Player' },
        { code: 'DBL-R', name: 'Doubles – Right/Deuce Court' },
        { code: 'DBL-L', name: 'Doubles – Left/Ad Court' },
      ],
    },
  ],
} as const;

export const getPositionsBySport = (sport: SportType): PositionOption[] =>
  SPORT_POSITIONS[sport].flatMap(g => g.positions);