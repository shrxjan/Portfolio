# SHRXJAN Portfolio

Portfolio of Shrijan Shrestha (SHRXJAN). Plain HTML, CSS and JavaScript, no build step.

## Structure
```
index.html          page content
css/
  base.css          colours, fonts, header, buttons
  hero.css          opening section
  sections.css      projects, about, skills, experience, contact
  effects.css       scroll pointers and toast
js/
  config.js         YOUR DETAILS: email, links, photo, project images
  render.js         builds projects and contact cards from config.js
  animation.js      pointer and scroll animation
assets/
  images/           profile photo and project photos
  resume/           resume PDF
```

## Add your details
Open `js/config.js`. Put files in `assets/` and point to them, for example
`photo: "assets/images/photo.jpg"` and `resume: "assets/resume/resume.pdf"`.

## Run locally
Open `index.html` in a browser, or run `python -m http.server` in this folder.

## Deploy
Push to GitHub, then Settings, Pages, deploy from branch `main`, folder `/ (root)`.
