---
title: 'Clinical Decision Support for Code Blue — GMDS 2023'
date: 2023-09-17
weight: 7               # order in Research & Projects (1 = first)
status: GMDS 2023 · Germany
tags:
  - Healthcare
  - FHIR
tech_stack:
  - Python
  - Django
  - FHIR
  - Random Forest
summary: |
  Clinical decision support tool that predicts patient mortality during Code
  Blue procedures, presented with the MoLIT group at the 68th GMDS Annual
  Conference in Heilbronn, Germany. Monolithic Python/Django tool that
  exchanges patient data through FHIR, with a Random Forest model in the
  backend.
image:
  caption: 'MoLIT — Institut für personalisierte Medizin'
  focal_point: Center
---

In September 2023 I took part in the **MoLIT group** session at the **68th GMDS
Annual Conference** in Heilbronn, Germany. Together with Diego and Alonso, I was
part of one of the two Chilean teams presenting their work.

![68th GMDS Annual Conference — Heilbronn, 17–21 September 2023](gmds-banner.png)

We built a **monolithic software tool in Python**, with **Django** as the
backend, to support clinical decisions during **Code Blue** (cardiac-arrest)
procedures by predicting patient mortality.

- **Interoperability:** patient data is exchanged through **FHIR**, the
  international standard for health records. Because the data arrives in an
  ordered, standard format, the tool can be deployed in any environment that
  supports FHIR.
- **Prediction:** a **Random Forest** model handles the processing in the
  backend and returns the risk estimate.

The repository is private because it contains sensitive patient data, but
[get in touch](/#contact) if you would like to know more about the project!

---

![At Heidelberg Castle](heidelberg.jpg)

*Thank you Felix, Kevin and friends for inviting us to Heidelberg to see the
castle! And thanks for the burgers!*
