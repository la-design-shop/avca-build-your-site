/**
 * Everything that changes from sport to sport. To add one: add an entry here, put 13 photos in upload/photos,
 * then run tools/capture_attract.py for its start-screen images and thumbnails. tests/sports.test.js checks the rest.
 *
 * photos: used by position across the templates. 0, 1, 2, 4 and 6 fill heroes, 5 and 10 the store tiles, 3 and 8 the
 * about sections. `programs` drive the main tiles, `more` fills larger grids, `camps` the camps & clinics row.
 */
export const SPORT_INFO = {
  volleyball: {
    label: 'Volleyball',
    assetDir: '',
    photos: ['vb-spike', 'vb-block', 'vb-serve', 'vb-bench', 'vb-dig', 'vb-coach', 'vb-jump', 'vb-hold', 'vb-ready', 'vb-gym', 'vb-ball', 'vb-net', 'vb-dark'],
    programs: ['Club Teams', 'Beach', 'Clinics', 'Summer Camps'],
    programAges: ['Ages 12U-18U', 'Ages 8U-11U', 'Ages 6U-10U', 'All ages'],
    pathway: [['Ages 3 to 7', 'Clinics'], ['Ages 8 to 12', 'Club Teams'], ['High school', 'Beach'], ['All ages', 'Summer Camps']],
    more: ['Private Lessons', 'Tryouts', 'Rec League', 'Tournaments', 'Strength & Speed', 'College Recruiting'],
    camps: ['Skills Clinics', 'Pre-Tryouts', 'Summer Camps', 'School Programs'],
    campTags: ['Off-season', 'Spring', 'June to August', 'Partner schools'],
    news: ['Tryout dates are set for next season', 'Our 16s qualified for nationals', 'Beach registration opens this week'],
    pros: [['Atlantic Pro Volleyball', 'Pro'], ['Metro Volleyball', 'Pro'], ['National Team', 'U20 camp'], ['Harbor Pro Club', 'Coach']],
    surface: 'court', venue: 'gym', contest: 'matches', firstTime: 'first serve', firstTouch: 'first touches',
    abbr: 'vbc|vc', placeholder: 'Lone Star Volleyball Club',
    glyph: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-1 4 0 7 3 9M3.6 9c4 0 7 1.5 8.4 3M20.4 9c-3 1-6 3-7.5 7M7 19.5c1-3 3-5.5 5-7.5"/>',
    samples: [
      { style: 'fountain', name: 'Cedar Ridge VBC', est: 'Est. 2014', primary: '#0F5132', secondary: '#F2C14E', crest: 4 },
      { style: 'nevada', name: 'Lone Star VBC', est: 'Est. 2009', primary: '#0B2545', secondary: '#F2B705', crest: 6 },
      { style: 'bolts', name: 'Harbor City Elite', est: 'Est. 1998', primary: '#5AAEE0', secondary: '#0E1B2A', crest: 10 },
      { style: 'tph', name: 'Summit Volleyball Academy', est: 'Est. 2011', primary: '#4B1D8F', secondary: '#F2B705', crest: 11 },
      { style: 'tnba', name: 'Westside 18s', est: 'Est. 2005', primary: '#F26B1D', secondary: '#0B2545', crest: 9 },
    ],
  },
  hockey: {
    label: 'Hockey',
    assetDir: 'hockey/',
    photos: ['hk-rush', 'hk-faceoff', 'hk-skater', 'hk-bench', 'hk-stick', 'hk-coach', 'hk-watch', 'hk-goalie', 'hk-battle', 'hk-rink', 'hk-jersey', 'hk-net', 'hk-glass'],
    programs: ['Travel Teams', 'House League', 'Learn to Play', 'Summer Camps'],
    programAges: ['Ages 10U-18U', 'Ages 8U-14U', 'Ages 4 to 8', 'All ages'],
    pathway: [['Ages 4 to 8', 'Learn to Play'], ['Ages 8 to 14', 'House League'], ['Ages 10U to 18U', 'Travel Teams'], ['All ages', 'Summer Camps']],
    more: ['Learn to Skate', 'Goalie Training', 'Girls Hockey', 'Tournaments', 'Power Skating', 'College Recruiting'],
    camps: ['Skills Clinics', 'Power Skating', 'Summer Camps', 'Goalie School'],
    campTags: ['Off-season', 'Spring', 'June to August', 'All levels'],
    news: ['Tryout dates are set for next season', 'Our 14U team is headed to nationals', 'Learn to Play registration opens this week'],
    pros: [['Atlantic Hockey Club', 'Pro'], ['Metro Hockey', 'Pro'], ['National Team', 'U20 camp'], ['Harbor Juniors', 'Coach']],
    surface: 'ice', venue: 'rink', contest: 'games', firstTime: 'first stride', firstTouch: 'first strides',
    abbr: 'hc|yha|aaa', placeholder: 'Lone Star Hockey Club',
    glyph: '<path d="M4.5 3l9.2 13.6c.7 1 1.7 1.4 2.9 1.4H20M19.5 3l-9.2 13.6c-.7 1-1.7 1.4-2.9 1.4H4"/><ellipse cx="12" cy="20.5" rx="2.8" ry="1.1" fill="currentColor"/>',
    samples: [
      { style: 'fountain', name: 'Cedar Ridge Hockey', est: 'Est. 2014', primary: '#0F5132', secondary: '#F2C14E', crest: 4 },
      { style: 'nevada', name: 'Lone Star Hockey', est: 'Est. 2009', primary: '#0B2545', secondary: '#F2B705', crest: 6 },
      { style: 'bolts', name: 'Harbor City Elite', est: 'Est. 1998', primary: '#5AAEE0', secondary: '#0E1B2A', crest: 10 },
      { style: 'tph', name: 'Summit Hockey Academy', est: 'Est. 2011', primary: '#4B1D8F', secondary: '#F2B705', crest: 11 },
      { style: 'tnba', name: 'Westside 16U', est: 'Est. 2005', primary: '#F26B1D', secondary: '#0B2545', crest: 9 },
    ],
  },
};

export const SPORT_IDS = Object.keys(SPORT_INFO);
export const DEFAULT_SPORT = 'volleyball';
export const sportInfo = (id) => SPORT_INFO[SPORT_IDS.includes(id) ? id : DEFAULT_SPORT];
