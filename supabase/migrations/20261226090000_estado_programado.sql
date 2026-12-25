-- Publicaciones programadas: aprobadas con una fecha de publicación futura.
-- Va en su propia migración porque un valor nuevo de enum no se puede usar en la misma transacción.
alter type public.estado_contenido add value if not exists 'programado' after 'en_revision';
