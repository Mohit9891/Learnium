// Additive, optional setup. Does not insert questions or replace existing records.
require('dotenv').config();
const mongoose = require('mongoose');
const { Exam, Subject } = require('../src/models');
const structure = require('../../shared/jee-structure.json');

async function run() {
  if (!process.argv.includes('--apply')) {
    console.log('Preview: upsert JEE and Physics, Chemistry, Mathematics. No chapters or questions.');
    console.log('Run npm run setup:jee -- --apply against your intended database to apply.');
    return;
  }
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const exam = await Exam.findOneAndUpdate({ slug: structure.slug }, {
      $setOnInsert: { name: structure.name, slug: structure.slug },
    }, { upsert: true, returnDocument: 'after' });
    for (const subject of structure.subjects) {
      await Subject.findOneAndUpdate({ exam: exam._id, slug: subject.slug }, {
        $setOnInsert: { exam: exam._id, ...subject },
      }, { upsert: true, returnDocument: 'after' });
    }
    console.log('JEE exam and three subjects are ready. Existing content was preserved.');
  } finally { await mongoose.disconnect(); }
}
run().catch(() => { console.error('JEE setup failed. Check database connectivity and configuration.'); process.exitCode = 1; });
