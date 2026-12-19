# ForensiX — Digital Forensics Laboratory

ForensiX is a small, front-end-only web app that demonstrates basic digital forensics tasks: verifying file integrity, inspecting image properties, and keeping a simple evidence log. It was built as an ICT semester project using HTML, CSS, JavaScript and Bootstrap 5.

Everything runs in the browser. No files are uploaded to a server, and no backend or installation is needed.

## Features

1. **SHA-256 Hash Generator** – Select any file and get its SHA-256 hash, useful for checking that a file has not been altered. Uses the browser's built-in Web Crypto API.
2. **Image Metadata Viewer** – Select an image to see its file name, size, MIME type, last-modified date, pixel dimensions and aspect ratio.
3. **Evidence Log** – Record evidence items (name, description, date seized, notes), view them in a table, and delete them. Records are stored in the browser's `localStorage`, so they persist between visits on the same browser.

## Project Structure

```
ForensiX/
├── index.html        # Main page (Home, Forensics Tools, Evidence Log)
├── css/
│   └── style.css     # Custom styles
├── js/
│   └── script.js     # Hashing, metadata and evidence log logic
├── images/
│   └── README.txt    # Optional folder for images or a logo
└── README.md
```

## How to Run

1. Download or clone this repository.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox).

Bootstrap and Bootstrap Icons are loaded from a CDN, so an internet connection is needed for the styling to appear.

## Technologies Used

- HTML5, CSS3, JavaScript (ES6)
- [Bootstrap 5.3](https://getbootstrap.com/) and Bootstrap Icons
- Web Crypto API (`crypto.subtle`) and `localStorage`

## Notes

- The evidence log is stored only in your own browser. Clearing site data will remove it.
- This is an educational project and is not a substitute for professional forensic tools.

## License

Created for educational purposes as an ICT semester project.
