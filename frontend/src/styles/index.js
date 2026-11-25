// Khu Admin: an toàn để import toàn cục (mọi selector nằm dưới [data-admin-theme] hoặc .va-*).
import "./admin-tokens.css";
import "./admin-utilities.css";

// KHÔNG import ielts-*.css ở đây: ielts-utilities.css có rule toàn cục (body, :focus-visible,
// ::selection) và sẽ đổi nền/chữ của cả landing page.
// Khi làm khu làm bài, import chúng bên trong component QuizRunner sau khi đã scope vào .ielts-exam.
