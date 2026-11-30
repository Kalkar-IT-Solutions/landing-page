---
# The new landing page with prices: the same page as the start page (layouts/neu.html
# takes title, description, szenen and texte from content/neu.md, nothing is
# written twice), with the prices of data/preise.yaml beside the services.
# Prices are not public yet: a draft stays out of the normal build, build
# with "hugo -D" to look at it.
layout: neu
url: /neu-preise/
draft: true
sitemap:
  disable: true
preise: true
---
