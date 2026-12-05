import app from './app.js';
import { environment } from './config/environment.js';

app.listen(environment.port, () => {
  console.log(`Handicap Assistance API prête sur http://localhost:${environment.port}`);
});
