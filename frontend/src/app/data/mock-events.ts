import { EventModel } from '../features/events/models/event.model';

export const MOCK_EVENTS: EventModel[] = [];

// export const MOCK_EVENTS: EventModel[] = [
//   // ==================== THEATRE ====================
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
//     title: 'Don\'t Bet on the Brits!',
//     category: 'theatre',
//     basePrice: 15.00,
//     soldTicketsCount: 140,
//     dateAndTime: '2026-10-14T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80',
//     description: 'A hilarious contemporary comedy following three lifelong friends whose casual weekend bets spiral into an absurd series of misadventures across European capitals.',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000001',
//       name: 'Tears and Laughter Theatre',
//       city: 'Sofia',
//       address: 'ul. Rakovski 127'
//     },
//     performers: [
//       { id: 'p1', name: 'Petar Petrov' },
//       { id: 'p2', name: 'Daniel Varbanov' },
//       { id: 'p3', name: 'Elena Petrova' }
//     ],
//     // Multiple cities and multiple dates per city:
//     schedules: [
//       {
//         id: 's101',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000001',
//           name: 'Tears and Laughter Theatre',
//           city: 'Sofia',
//           address: 'ul. Rakovski 127'
//         },
//         dateAndTime: '2026-10-14T19:30:00Z',
//         startingPrice: 15.00
//       },
//       {
//         id: 's102',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000001',
//           name: 'Tears and Laughter Theatre',
//           city: 'Sofia',
//           address: 'ul. Rakovski 127'
//         },
//         dateAndTime: '2026-10-15T20:00:00Z',
//         startingPrice: 18.00
//       },
//       {
//         id: 's103',
//         city: 'Plovdiv',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000003',
//           name: 'Drama Theatre Plovdiv',
//           city: 'Plovdiv',
//           address: 'ul. Knyaz Alexander I 38'
//         },
//         dateAndTime: '2026-10-24T19:00:00Z',
//         startingPrice: 16.00
//       },
//       {
//         id: 's104',
//         city: 'Varna',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000009',
//           name: 'Festival and Congress Centre',
//           city: 'Varna',
//           address: 'bul. Slivnitsa 2'
//         },
//         dateAndTime: '2026-11-04T19:30:00Z',
//         startingPrice: 20.00
//       }
//     ]
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
//     title: 'Hamlet: Modern Perspective',
//     category: 'theatre',
//     basePrice: 20.00,
//     soldTicketsCount: 88,
//     dateAndTime: '2026-10-18T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=800&q=80',
//     description: 'Shakespeare\'s masterwork reimagined with bold minimalist stage craft, experimental live soundscapes, and an electric psychological intensity.',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000002',
//       name: 'National Theatre Ivan Vazov',
//       city: 'Sofia',
//       address: 'ul. Dyakon Ignatiy 5'
//     },
//     performers: [
//       { id: 'p4', name: 'Alexander Tonev' },
//       { id: 'p5', name: 'Maria Bakalova' }
//     ],
//     schedules: [
//       {
//         id: 's201',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000002',
//           name: 'National Theatre Ivan Vazov',
//           city: 'Sofia'
//         },
//         dateAndTime: '2026-10-18T19:00:00Z',
//         startingPrice: 20.00
//       },
//       {
//         id: 's202',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000002',
//           name: 'National Theatre Ivan Vazov',
//           city: 'Sofia'
//         },
//         dateAndTime: '2026-10-25T19:00:00Z',
//         startingPrice: 20.00
//       },
//       {
//         id: 's203',
//         city: 'Burgas',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000010',
//           name: 'Adriana Budevska Drama Theatre',
//           city: 'Burgas'
//         },
//         dateAndTime: '2026-11-12T19:30:00Z',
//         startingPrice: 18.00
//       }
//     ]
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
//     title: 'A Midsummer Night\'s Dream',
//     category: 'theatre',
//     basePrice: 18.50,
//     soldTicketsCount: 210,
//     dateAndTime: '2026-10-22T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
//     description: 'Enter a mystical Athenian woodland where young lovers collide with eccentric forest fairies and enchanted spells in this visually dazzling production.',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000003',
//       name: 'Drama Theatre Plovdiv',
//       city: 'Plovdiv',
//       address: 'ul. Knyaz Alexander I 38'
//     }
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
//     title: 'Waiting for Godot',
//     category: 'theatre',
//     basePrice: 16.00,
//     soldTicketsCount: 45,
//     dateAndTime: '2026-11-03T20:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000001',
//       name: 'Tears and Laughter Theatre',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
//     title: 'The Cherry Orchard',
//     category: 'theatre',
//     basePrice: 22.00,
//     soldTicketsCount: 160,
//     dateAndTime: '2026-11-07T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000002',
//       name: 'National Theatre Ivan Vazov',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
//     title: 'Cyrano de Bergerac',
//     category: 'theatre',
//     basePrice: 24.00,
//     soldTicketsCount: 95,
//     dateAndTime: '2026-11-14T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000003',
//       name: 'Drama Theatre Plovdiv',
//       city: 'Plovdiv'
//     }
//   },
//   {
//     id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17',
//     title: 'Romeo and Juliet',
//     category: 'theatre',
//     basePrice: 21.00,
//     soldTicketsCount: 310,
//     dateAndTime: '2026-11-21T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000001',
//       name: 'Tears and Laughter Theatre',
//       city: 'Sofia'
//     }
//   },
//
//   // ==================== CONCERTS ====================
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21',
//     title: 'Arctic Monkeys Tribute Night',
//     category: 'concerts',
//     basePrice: 25.00,
//     soldTicketsCount: 450,
//     dateAndTime: '2026-10-25T21:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
//     description: 'Get ready for an electric night celebrating Sheffield\'s finest indie-rock catalogue, covering timeless anthems from Whatever People Say I Am to AM.',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000004',
//       name: 'Joy Station',
//       city: 'Sofia'
//     },
//     performers: [
//       { id: 'p6', name: 'The Subsonic Band' },
//       { id: 'p7', name: 'DJ Vlad' }
//     ],
//     schedules: [
//       {
//         id: 's301',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000004',
//           name: 'Joy Station',
//           city: 'Sofia'
//         },
//         dateAndTime: '2026-10-25T21:00:00Z',
//         startingPrice: 25.00
//       },
//       {
//         id: 's302',
//         city: 'Plovdiv',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000005',
//           name: 'Ancient Theatre',
//           city: 'Plovdiv'
//         },
//         dateAndTime: '2026-10-31T20:30:00Z',
//         startingPrice: 28.00
//       },
//       {
//         id: 's303',
//         city: 'Varna',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000009',
//           name: 'Palace of Culture and Sports',
//           city: 'Varna'
//         },
//         dateAndTime: '2026-11-06T21:00:00Z',
//         startingPrice: 25.00
//       }
//     ]
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
//     title: 'Symphony Under the Stars',
//     category: 'concerts',
//     basePrice: 35.00,
//     soldTicketsCount: 320,
//     dateAndTime: '2026-11-02T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000005',
//       name: 'Ancient Theatre',
//       city: 'Plovdiv'
//     }
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23',
//     title: 'Neon Waves Indie Rock Fest',
//     category: 'concerts',
//     basePrice: 28.00,
//     soldTicketsCount: 512,
//     dateAndTime: '2026-11-12T20:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000006',
//       name: 'Mixtape 5',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24',
//     title: 'Vivaldi Four Seasons Live',
//     category: 'concerts',
//     basePrice: 30.00,
//     soldTicketsCount: 190,
//     dateAndTime: '2026-11-20T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000007',
//       name: 'Bulgaria Concert Hall',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25',
//     title: 'Electro Sunset Live',
//     category: 'concerts',
//     basePrice: 35.00,
//     soldTicketsCount: 380,
//     dateAndTime: '2026-11-27T22:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000006',
//       name: 'Mixtape 5',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26',
//     title: 'Acoustic Unplugged Session',
//     category: 'concerts',
//     basePrice: 20.00,
//     soldTicketsCount: 110,
//     dateAndTime: '2026-12-04T20:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000004',
//       name: 'Joy Station',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a27',
//     title: 'Midnight Jazz Quartet',
//     category: 'concerts',
//     basePrice: 22.00,
//     soldTicketsCount: 140,
//     dateAndTime: '2026-12-11T21:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000007',
//       name: 'Bulgaria Concert Hall',
//       city: 'Sofia'
//     }
//   },
//
//   // ==================== MUSICALS ====================
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a31',
//     title: 'The Phantom of the Opera',
//     category: 'musicals',
//     basePrice: 32.00,
//     soldTicketsCount: 600,
//     dateAndTime: '2026-10-30T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=80',
//     description: 'Andrew Lloyd Webber\'s worldwide musical phenomenon. Featuring a lavish orchestra, iconic costumes, and legendary songs including "The Music of the Night".',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000008',
//       name: 'National Musical Theatre',
//       city: 'Sofia'
//     },
//     performers: [
//       { id: 'p8', name: 'Hristo Sarafov' },
//       { id: 'p9', name: 'Vesela Delcheva' }
//     ],
//     schedules: [
//       {
//         id: 's401',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000008',
//           name: 'National Musical Theatre',
//           city: 'Sofia'
//         },
//         dateAndTime: '2026-10-30T19:00:00Z',
//         startingPrice: 32.00
//       },
//       {
//         id: 's402',
//         city: 'Sofia',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000008',
//           name: 'National Musical Theatre',
//           city: 'Sofia'
//         },
//         dateAndTime: '2026-11-01T18:00:00Z',
//         startingPrice: 35.00
//       },
//       {
//         id: 's403',
//         city: 'Varna',
//         venue: {
//           id: 'v1000000-0000-0000-0000-000000000011',
//           name: 'State Opera Varna',
//           city: 'Varna'
//         },
//         dateAndTime: '2026-11-18T19:00:00Z',
//         startingPrice: 30.00
//       }
//     ]
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a32',
//     title: 'Les Misérables',
//     category: 'musicals',
//     basePrice: 38.00,
//     soldTicketsCount: 740,
//     dateAndTime: '2026-11-08T18:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000008',
//       name: 'National Musical Theatre',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
//     title: 'Chicago - The Broadway Classic',
//     category: 'musicals',
//     basePrice: 34.00,
//     soldTicketsCount: 420,
//     dateAndTime: '2026-11-15T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000008',
//       name: 'National Musical Theatre',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a34',
//     title: 'Mamma Mia!',
//     category: 'musicals',
//     basePrice: 29.00,
//     soldTicketsCount: 890,
//     dateAndTime: '2026-11-28T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000005',
//       name: 'State Opera Plovdiv',
//       city: 'Plovdiv'
//     }
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a35',
//     title: 'Cats - The Musical',
//     category: 'musicals',
//     basePrice: 36.00,
//     soldTicketsCount: 510,
//     dateAndTime: '2026-12-05T19:30:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000008',
//       name: 'National Musical Theatre',
//       city: 'Sofia'
//     }
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a36',
//     title: 'West Side Story',
//     category: 'musicals',
//     basePrice: 33.00,
//     soldTicketsCount: 460,
//     dateAndTime: '2026-12-12T19:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000005',
//       name: 'State Opera Plovdiv',
//       city: 'Plovdiv'
//     }
//   },
//   {
//     id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a37',
//     title: 'The Lion King Musical',
//     category: 'musicals',
//     basePrice: 40.00,
//     soldTicketsCount: 980,
//     dateAndTime: '2026-12-19T18:00:00Z',
//     imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
//     venue: {
//       id: 'v1000000-0000-0000-0000-000000000008',
//       name: 'National Musical Theatre',
//       city: 'Sofia'
//     }
//   }
// ];
