const STUDENT_ROLL_NUMBER = '2500320100391';
const STUDENT_NAME = 'Bharat Pratap Singh';

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <span className="footer-student">
            Roll No: {STUDENT_ROLL_NUMBER} | Name: {STUDENT_NAME}
          </span>
        </div>
        <div className="footer-meta">
          Campus Event Registration System &copy; {year} &bull; Full Stack Development (MT2)
        </div>
      </div>
    </footer>
  );
}

export default Footer;
