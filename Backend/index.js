require('dotenv').config()
const connectToMongo = require('./db')
const express = require('express')
const bodyParser = require('body-parser');

connectToMongo();
const app = express()
var cors = require('cors');
const cookieParser = require("cookie-parser");
const { PORT, CORS_ORIGIN } = require('./config');
app.set('trust proxy', 1);
const corsOrigin =
  typeof CORS_ORIGIN === 'string' && CORS_ORIGIN.includes(',')
    ? CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : CORS_ORIGIN;
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(cookieParser());
app.use(bodyParser.json());
const port = PORT;
app.use(express.json());
app.use('/api/auth',require('./routes/auth'))
app.use('/api/g',require('./routes/gate_stoken'))
app.use('/api/c',require('./routes/complains_route'))
app.use('/api/b',require('./routes/room_allot'))
app.use('/api/a',require('./routes/attendence'))
app.use('/api/f',require('./routes/feedback'))



app.use('/api/admin_auth',require('./routes/admin_routes/admin_auth'))
app.use('/api/ad',require('./routes/admin_routes/getallusers'))
app.use('/api/ud',require('./routes/admin_routes/updates'))
app.use('/api/an',require('./routes/announcements'))
app.use('/api/m',require('./routes/mess'))
app.get('/', (req, res) => {
  res.send('Hello World!')
})













app.listen(port, () => {
  console.log(`Hostel backend listening on http://localhost:${port}`)
})
