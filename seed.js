const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const animals = [
  { name: "Buddy", breed: "Golden Retriever", age: "3 years", health: "Healthy - Vaccinated", emoji: "🐕", activity: "Loves fetch, swimming, hiking", location: "12 Oak Street, Portland", parent: "Sarah Mitchell", parentPhone: "+1-555-0142", adoptionStatus: "fostered" },
  { name: "Whiskers", breed: "Persian Cat", age: "2 years", health: "Minor eye condition - Under treatment", emoji: "🐈", activity: "Indoor play, lap sitting", location: "45 Maple Ave, Seattle", parent: "James Parker", parentPhone: "+1-555-0198", adoptionStatus: "fostered" },
  { name: "Max", breed: "German Shepherd", age: "4 years", health: "Healthy - Recently neutered", emoji: "🐕‍🦺", activity: "Guard training, agility", location: "78 Pine Road, Denver", parent: "Lisa Wong", parentPhone: "+1-555-0233", adoptionStatus: "fostered" },
  { name: "Luna", breed: "Siamese Cat", age: "1 year", health: "Healthy - All vaccines current", emoji: "🐱", activity: "Climbing, playing with toys", location: "23 Birch Lane, Austin", parent: "Street rescue - No parent", parentPhone: "N/A", adoptionStatus: "available" },
  { name: "Rocky", breed: "Bulldog", age: "5 years", health: "Hip dysplasia - Managed with meds", emoji: "🐶", activity: "Short walks, napping", location: "56 Elm Street, Chicago", parent: "Tom Henderson", parentPhone: "+1-555-0311", adoptionStatus: "fostered" },
  { name: "Coco", breed: "Labrador Mix", age: "8 months", health: "Healthy - Needs final vaccination", emoji: "🐕", activity: "Running, chewing toys", location: "Street found - Shelter #4, Miami", parent: "Street rescue - No parent", parentPhone: "N/A", adoptionStatus: "available" }
];

const donations = [
  { donor: "Emily Johnson", amount: "$500", pet: "Buddy", date: "Dec 2024", condition: "Surgery for broken leg - Fully recovered", medical: true, emoji: "🐕", status: "Recovered" },
  { donor: "Tech Corp Foundation", amount: "$2,000", pet: "Multiple Street Cats", date: "Nov 2024", condition: "Vaccination drive for 15 street cats", medical: true, emoji: "🐱", status: "Ongoing" },
  { donor: "Anonymous", amount: "$150", pet: "Rocky", date: "Jan 2025", condition: "Monthly hip medication supply", medical: true, emoji: "🐶", status: "Under Treatment" },
  { donor: "Maria Garcia", amount: "$300", pet: "Luna", date: "Oct 2024", condition: "Spaying surgery - Healthy recovery", medical: false, emoji: "🐱", status: "Recovered" }
];

const rescues = [
  { pet: "Coco", condition: "Found malnourished on highway", status: "OK - Fully recovered", date: "Aug 2024", emoji: "🐕", severity: "Critical", outcome: "Now in foster care, ready for adoption" },
  { pet: "Street Cat Colony", condition: "5 kittens abandoned in a box", status: "OK - All placed in foster", date: "Sep 2024", emoji: "🐱", severity: "Moderate", outcome: "3 adopted, 2 in foster" },
  { pet: "Rex", condition: "Hit by car, broken hind leg", status: "Under Treatment", date: "Jan 2025", emoji: "🐕", severity: "Critical", outcome: "Surgery performed, 6 weeks recovery expected" },
  { pet: "Mittens", condition: "Stuck in drain pipe for 2 days", status: "OK - Minor dehydration", date: "Dec 2024", emoji: "🐈", severity: "Low", outcome: "Recovered in 24 hours, adopted by rescuer" }
];

const vet_appointments = [
  { pet: "Buddy", doctor: "Dr. Amanda Richards", hospital: "PawCare Animal Hospital", address: "100 Vet Blvd, Portland", date: "Feb 15, 2025", time: "10:00 AM", condition: "Annual checkup & vaccination", emoji: "🐕" },
  { pet: "Whiskers", doctor: "Dr. Kevin Patel", hospital: "Feline Wellness Center", address: "222 Cat Lane, Seattle", date: "Feb 18, 2025", time: "2:30 PM", condition: "Eye condition follow-up", emoji: "🐈" },
  { pet: "Rocky", doctor: "Dr. Susan Lee", hospital: "City Pet Clinic", address: "88 Health Ave, Chicago", date: "Feb 20, 2025", time: "11:00 AM", condition: "Hip dysplasia management review", emoji: "🐶" },
  { pet: "Rex", doctor: "Dr. Amanda Richards", hospital: "PawCare Animal Hospital", address: "100 Vet Blvd, Portland", date: "Feb 22, 2025", time: "9:00 AM", condition: "Post-surgery leg examination", emoji: "🐕" },
  { pet: "Coco", doctor: "Dr. Maria Santos", hospital: "Sunshine Vet Care", address: "55 Ocean Dr, Miami", date: "Feb 25, 2025", time: "3:00 PM", condition: "Final puppy vaccination", emoji: "🐕" }
];

const clients = [
  { name: "Sarah Mitchell", role: "Pet Parent", pets: "Buddy (Golden Retriever)", since: "2022", location: "Portland, OR", phone: "+1-555-0142", email: "sarah.m@email.com" },
  { name: "James Parker", role: "Pet Parent & Donor", pets: "Whiskers (Persian Cat)", since: "2023", location: "Seattle, WA", phone: "+1-555-0198", email: "j.parker@email.com" },
  { name: "Lisa Wong", role: "Foster Parent", pets: "Max (German Shepherd), Coco (Labrador Mix)", since: "2021", location: "Denver, CO", phone: "+1-555-0233", email: "lisa.w@email.com" },
  { name: "Tom Henderson", role: "Pet Parent", pets: "Rocky (Bulldog)", since: "2020", location: "Chicago, IL", phone: "+1-555-0311", email: "tom.h@email.com" },
  { name: "Emily Johnson", role: "Major Donor", pets: "None (Supports rescue operations)", since: "2023", location: "New York, NY", phone: "+1-555-0455", email: "emily.j@email.com" },
  { name: "Maria Garcia", role: "Volunteer & Donor", pets: "Adopted Mittens after rescue", since: "2024", location: "Austin, TX", phone: "+1-555-0567", email: "maria.g@email.com" }
];

async function seed() {
  try {
    console.log('🌱 Starting seed...');

    await supabase.from('animals').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: a } = await supabase.from('animals').insert(animals);
    if (a) throw a;
    console.log('✅ Animals seeded!');

    await supabase.from('donations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: d } = await supabase.from('donations').insert(donations);
    if (d) throw d;
    console.log('✅ Donations seeded!');

    await supabase.from('rescues').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: r } = await supabase.from('rescues').insert(rescues);
    if (r) throw r;
    console.log('✅ Rescues seeded!');

    await supabase.from('vet_appointments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: v } = await supabase.from('vet_appointments').insert(vet_appointments);
    if (v) throw v;
    console.log('✅ Vet appointments seeded!');

    await supabase.from('clients').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: c } = await supabase.from('clients').insert(clients);
    if (c) throw c;
    console.log('✅ Clients seeded!');

    console.log('🎉 All data seeded successfully!');
  } catch (err) {
    console.log('❌ Seed error:', err.message);
  }
}

seed();