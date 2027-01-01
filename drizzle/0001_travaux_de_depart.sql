-- Les 14 étiquettes dessinées dans le modèle 3D d'origine, avec leur position,
-- et la tâche de l'ancienne page To-Do.
INSERT INTO "tasks" ("title", "category", "place", "pin_x", "pin_y", "pin_z") VALUES
  ('Fuite intérieure au niveau du poêle', 'leak', '', -1.17, 2.8, -3.94),
  ('Fuite de gouttière', 'leak', '', -2.35, 2.8, -4.89),
  ('Fuite de gouttière', 'leak', '', -6.34, 2.8, 4.6),
  ('Fuite de gouttière', 'leak', '', 6.53, 2.8, 5.1),
  ('Fuite à la cheminée', 'leak', '', -4.91, 2.8, -1.77),
  ('Fuite', 'leak', '', -3.92, 2.9, 3.14),
  ('Fenêtre', 'leak', 'Étage', -4.87, 2.8, 5.35),
  ('Sécurité du poêle', 'safety', '', 1.5, 2.8, -5.12),
  ('Sécurité électrique', 'safety', '', -1.57, 2.8, 0.31),
  ('Calfeutrer la porte', 'works', '', 4.97, 2.8, 4),
  ('Fenêtre', 'works', 'Étage', 7.92, 2.8, 0.07),
  ('Travaux de la fenêtre et mortier du mur', 'works', '', 7.99, 2.8, -3.02),
  ('Abeilles charpentières : reboucher les trous', 'works', '', 8.5, 2.8, 2.8),
  ('Mur qui s''effrite', 'works', '', -8.13, 2.8, -3.44),
  ('Mettre le lien d''une cagnotte ou l''IBAN de Cbour', 'other', '', NULL, NULL, NULL);
