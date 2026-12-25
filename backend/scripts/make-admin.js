require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('../src/models');
const { isAdminEmail } = require('../src/utils/adminAllowlist');

async function run() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email || !isAdminEmail(email)) {
    console.error('Provide an email already configured in ADMIN_EMAILS');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' });
  if (!user) {
    console.error(`No user found with email ${email}`);
    await mongoose.disconnect();
    process.exit(1);
  }
  console.info(JSON.stringify({ event: 'admin_role_change', actor: 'operator-cli', targetId: String(user._id), role: 'admin', timestamp: new Date().toISOString() }));
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Admin promotion failed');
  process.exit(1);
});
