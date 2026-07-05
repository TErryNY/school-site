import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { pool, withTransaction } from './pool.js';

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

const dateOnly = (days) => daysFromNow(days).slice(0, 10);

const UNSPLASH = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

const run = async () => {
  console.log('Seeding database...');

  await withTransaction(async (client) => {
    // ---- Clear existing data (safe for re-seeding) ----
    await client.query(`
      TRUNCATE enquiries, gallery, reviews, bookings, events,
               announcements, applications, children, parents, settings, users
      RESTART IDENTITY CASCADE;
    `);

    // ---- Admin user ----
    const passwordHash = await bcrypt.hash(env.admin.password, 10);
    const { rows: adminRows } = await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id`,
      [env.admin.name, env.admin.email.toLowerCase(), passwordHash],
    );
    const adminId = adminRows[0].id;

    const staffHash = await bcrypt.hash('Staff123!', 10);
    await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'staff')`,
      ['Front Office', 'office@totallykids.ac.zm', staffHash],
    );

    // ---- Parents & children ----
    const parents = [
      ['Mercy Banda', 'mercy.banda@example.com', '+260966112233', 'Ibex Hill, Lusaka'],
      ['Joseph Phiri', 'joseph.phiri@example.com', '+260955443322', 'Kabulonga, Lusaka'],
      ['Chanda Mulenga', 'chanda.m@example.com', '+260977889900', 'Roma, Lusaka'],
    ];
    const parentIds = [];
    for (const [full_name, email, phone, address] of parents) {
      const { rows } = await client.query(
        `INSERT INTO parents (full_name, email, phone, address)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [full_name, email, phone, address],
      );
      parentIds.push(rows[0].id);
    }

    const children = [
      [parentIds[0], 'Tamara Banda', '2021-04-12', 'female'],
      [parentIds[1], 'Elijah Phiri', '2020-09-01', 'male'],
      [parentIds[2], 'Naomi Mulenga', '2022-01-20', 'female'],
    ];
    const childIds = [];
    for (const [parent_id, full_name, dob, gender] of children) {
      const { rows } = await client.query(
        `INSERT INTO children (parent_id, full_name, date_of_birth, gender)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [parent_id, full_name, dob, gender],
      );
      childIds.push(rows[0].id);
    }

    // ---- Applications ----
    const year = new Date().getFullYear();
    const applications = [
      {
        num: `TKPS-${year}-0001`,
        parent_id: parentIds[0], child_id: childIds[0],
        parent_name: 'Mercy Banda', parent_phone: '+260966112233', parent_email: 'mercy.banda@example.com',
        child_name: 'Tamara Banda', dob: '2021-04-12', age: 5, grade: 'Reception',
        term: 'Term 1', prev: 'Little Angels Daycare', medical: 'Mild pollen allergy',
        emergency: 'John Banda +260966000111', status: 'approved',
      },
      {
        num: `TKPS-${year}-0002`,
        parent_id: parentIds[1], child_id: childIds[1],
        parent_name: 'Joseph Phiri', parent_phone: '+260955443322', parent_email: 'joseph.phiri@example.com',
        child_name: 'Elijah Phiri', dob: '2020-09-01', age: 5, grade: 'Grade R',
        term: 'Term 1', prev: 'None', medical: 'None',
        emergency: 'Grace Phiri +260955000222', status: 'reviewing',
      },
      {
        num: `TKPS-${year}-0003`,
        parent_id: parentIds[2], child_id: childIds[2],
        parent_name: 'Chanda Mulenga', parent_phone: '+260977889900', parent_email: 'chanda.m@example.com',
        child_name: 'Naomi Mulenga', dob: '2022-01-20', age: 4, grade: 'Playgroup',
        term: 'Term 2', prev: 'None', medical: 'Asthma - carries inhaler',
        emergency: 'Peter Mulenga +260977000333', status: 'pending',
      },
    ];
    for (const a of applications) {
      await client.query(
        `INSERT INTO applications
          (application_number, parent_id, child_id, parent_name, parent_phone, parent_email,
           child_name, date_of_birth, age, preferred_grade, preferred_term, previous_school,
           medical_notes, emergency_contact, status, reviewed_by, reviewed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          a.num, a.parent_id, a.child_id, a.parent_name, a.parent_phone, a.parent_email,
          a.child_name, a.dob, a.age, a.grade, a.term, a.prev, a.medical, a.emergency, a.status,
          a.status === 'pending' ? null : adminId,
          a.status === 'pending' ? null : new Date().toISOString(),
        ],
      );
    }

    // ---- Announcements ----
    const announcements = [
      ['Term 2 Opens Monday!', 'We warmly welcome all our little learners back for an exciting Term 2. Classes resume at 07:30.', 'academic', 'high', 'published', daysFromNow(-1), daysFromNow(30)],
      ['Annual Sports Day', 'Join us for a fun-filled Sports Day with races, games and refreshments for the whole family.', 'event', 'normal', 'published', daysFromNow(-3), daysFromNow(21)],
      ['Parent-Teacher Meeting', 'Individual progress meetings will be held this Friday. Please book your preferred slot at the front office.', 'academic', 'high', 'published', daysFromNow(-2), daysFromNow(10)],
      ['Fee Payment Reminder', 'A gentle reminder that Term 2 fees are due by the end of the month. Thank you for your continued partnership.', 'general', 'normal', 'published', daysFromNow(-5), daysFromNow(14)],
      ['Health Advisory: Flu Season', 'Please keep unwell children at home to help us keep every child safe and healthy. Sanitising stations are available at all entrances.', 'urgent', 'urgent', 'published', daysFromNow(0), daysFromNow(20)],
      ['Graduation Ceremony 2026', 'Our Reception graduates will be celebrated at a special ceremony. Family invitations to follow soon.', 'event', 'normal', 'published', daysFromNow(-6), daysFromNow(45)],
      ['Public Holiday Notice', 'The school will be closed for the upcoming public holiday. We reopen the following day.', 'general', 'low', 'published', daysFromNow(-7), daysFromNow(12)],
      ['Draft: New Uniform Supplier', 'Details being finalised with the new uniform supplier.', 'general', 'low', 'draft', daysFromNow(0), null],
    ];
    for (const [title, description, category, priority, status, posted_at, expiry] of announcements) {
      await client.query(
        `INSERT INTO announcements
          (title, description, category, priority, status, posted_at, expiry_date, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [title, description, category, priority, status, posted_at, expiry, adminId],
      );
    }

    // ---- Events ----
    const events = [
      ['Sports Day', 'A morning of races, obstacle courses and family fun.', 'sports', daysFromNow(21), 'School Grounds'],
      ['Open Day', 'Prospective families are invited to tour the school and meet our teachers.', 'open-day', daysFromNow(14), 'Main Campus'],
      ['Parents Meeting', 'Termly parents meeting covering curriculum and calendar updates.', 'meeting', daysFromNow(10), 'Assembly Hall'],
      ['Graduation Ceremony', 'Celebrating our Reception class graduates.', 'graduation', daysFromNow(45), 'Assembly Hall'],
      ['Mid-Term Break', 'School closed for mid-term break.', 'holiday', daysFromNow(28), null],
      ['Guided School Tour', 'Book a guided walk-through of our classrooms and play areas.', 'tour', daysFromNow(7), 'Reception'],
    ];
    for (const [title, description, category, start, location] of events) {
      await client.query(
        `INSERT INTO events (title, description, category, start_date, location, created_by)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [title, description, category, start, location, adminId],
      );
    }

    // ---- Bookings ----
    const bookings = [
      ['Alice Tembo', 'alice.tembo@example.com', '+260966554433', 'tour', dateOnly(3), '09:00', 'confirmed'],
      ['Brian Zulu', 'brian.zulu@example.com', '+260955667788', 'admissions', dateOnly(4), '10:30', 'pending'],
      ['Faith Mwamba', 'faith.mwamba@example.com', '+260977001122', 'meeting', dateOnly(5), '11:00', 'pending'],
    ];
    for (const [parent_name, email, phone, reason, date, time, status] of bookings) {
      await client.query(
        `INSERT INTO bookings (parent_name, email, phone, reason, visit_date, visit_time, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [parent_name, email, phone, reason, date, time, status],
      );
    }

    // ---- Reviews ----
    const reviews = [
      ['Mercy Banda', 'Reception', 5, 'Totally Kids has been a blessing for our daughter. The teachers are warm, attentive and truly care about each child.', 'approved', true],
      ['Joseph Phiri', 'Grade R', 5, 'A safe, joyful and stimulating environment. My son looks forward to school every single day!', 'approved', true],
      ['Chanda Mulenga', 'Playgroup', 4, 'Wonderful facilities and lovely staff. Communication with parents is excellent.', 'approved', false],
      ['Ruth Sakala', 'Reception', 5, 'The outdoor play areas and creative arts programme are fantastic. Highly recommend.', 'approved', false],
      ['Anonymous Parent', 'Grade R', 5, 'Cannot fault this school. Pending moderation review.', 'pending', false],
    ];
    for (const [name, grade, rating, comment, status, featured] of reviews) {
      await client.query(
        `INSERT INTO reviews (name, child_grade, rating, comment, status, is_featured, approved_by, approved_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          name, grade, rating, comment, status, featured,
          status === 'approved' ? adminId : null,
          status === 'approved' ? new Date().toISOString() : null,
        ],
      );
    }

    // ---- Gallery ----
    const gallery = [
      ['Bright Classrooms', 'classrooms', '1503676260728-1c00da094a0b'],
      ['Reading Corner', 'classrooms', '1587616211892-f743fcca64f9'],
      ['Outdoor Adventures', 'outdoor-play', '1526634332515-d56c5fd16991'],
      ['Sandpit Fun', 'outdoor-play', '1472162072942-cd5147eb3902'],
      ['Graduation Day', 'graduation', '1580582932707-520aed937b7b'],
      ['Creative Arts', 'learning-activities', '1499336315816-097655dcfbda'],
      ['Building Blocks', 'learning-activities', '1516627145497-ae6968895b74'],
      ['Sports Day', 'sports', '1530549387789-4c1017266635'],
      ['Concert Evening', 'events', '1533174072545-7a4b6ad7a6c3'],
      ['Story Time', 'events', '1544717305-2782549b5136'],
    ];
    let order = 0;
    for (const [title, category, id] of gallery) {
      await client.query(
        `INSERT INTO gallery (title, category, image_url, sort_order, uploaded_by)
         VALUES ($1,$2,$3,$4,$5)`,
        [title, category, UNSPLASH(`photo-${id}`), order++, adminId],
      );
    }

    // ---- Enquiries ----
    await client.query(
      `INSERT INTO enquiries (name, email, phone, subject, message, status)
       VALUES
        ($1,$2,$3,$4,$5,'new'),
        ($6,$7,$8,$9,$10,'read')`,
      [
        'Natasha Lungu', 'natasha.lungu@example.com', '+260966123456', 'Admission enquiry',
        'Hello, I would like to know if you have space for a 3 year old for the next term.',
        'David Mumba', 'david.mumba@example.com', '+260955987654', 'School fees',
        'Please could you send me the latest fee structure? Thank you.',
      ],
    );

    // ---- Settings ----
    const settings = [
      ['school', {
        name: 'Totally Kids Preparatory School',
        tagline: 'Nurturing world-class early education in a safe and inspiring environment.',
        address: 'Ibex Hill, Near American Embassy, Lusaka',
        phone: '+260777190130',
        email: 'info@totallykids.ac.zm',
        hours: '07:30 – 12:30',
        ageGroups: '1 – 5 Years',
      }],
      ['tour', {
        videoUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
      }],
    ];
    for (const [key, value] of settings) {
      await client.query(
        `INSERT INTO settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, JSON.stringify(value)],
      );
    }
  });

  console.log('Seed complete.');
  console.log(`Admin login: ${env.admin.email} / ${env.admin.password}`);
};

run()
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await pool.end().catch(() => {});
    process.exit(1);
  });
