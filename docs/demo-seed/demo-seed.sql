-- Dados fictícios para as capturas de tela. Aplicar SOMENTE no banco de demonstração
-- (container catalogo-demo-db, porta 5433), depois que o Flyway rodar V1 a V5.
--   docker exec -i catalogo-demo-db psql -U catalogo -d catalogo < docs/demo-seed/demo-seed.sql

-- Fotos de exemplo do placehold.co (texto laranja) saem; o app mostra as iniciais.
UPDATE pessoa SET foto_url = NULL WHERE foto_url LIKE 'https://placehold.co/%';

-- Avaliações extras com nomes fictícios, para "Em alta" e as médias variarem.
INSERT INTO avaliacao (titulo_id, nota, comentario, nome_avaliador)
SELECT t.id, v.nota, v.comentario, v.nome
FROM (VALUES
  ('Breaking Bad', 10.0, 'Cada temporada é melhor que a anterior.', 'Helena'),
  ('Breaking Bad', 9.5, 'O final amarra tudo.', 'Otávio'),
  ('Breaking Bad', 9.0, NULL, 'Lívia'),
  ('Breaking Bad', 9.5, 'Personagens muito bem escritos.', 'Rodrigo'),
  ('Stranger Things', 9.0, 'A trilha sonora é ótima.', 'Helena'),
  ('Stranger Things', 8.5, 'A terceira temporada caiu um pouco.', 'Mauro'),
  ('Stranger Things', 9.0, NULL, 'Lívia'),
  ('Round 6', 8.0, 'Começo muito forte.', 'Rodrigo'),
  ('Round 6', 9.0, 'Não dá para parar de assistir.', 'Yasmin'),
  ('Round 6', 7.5, NULL, 'Mauro'),
  ('Oppenheimer', 9.0, 'O som no cinema foi uma experiência.', 'Yasmin'),
  ('Oppenheimer', 8.5, NULL, 'Rodrigo'),
  ('Oppenheimer', 9.5, 'Cillian Murphy está impecável.', 'Helena'),
  ('Interestelar', 10.0, 'A cena da doca me pegou.', 'Lívia'),
  ('Interestelar', 9.0, NULL, 'Mauro'),
  ('Parasita', 9.5, 'Muda de gênero no meio e funciona.', 'Otávio'),
  ('Parasita', 9.0, NULL, 'Yasmin'),
  ('The Office', 9.0, 'Revejo todo ano.', 'Mauro'),
  ('The Office', 8.5, NULL, 'Helena'),
  ('Matrix', 9.0, 'Ainda impressiona.', 'Rodrigo'),
  ('Toy Story', 8.5, 'Clássico da infância.', 'Lívia'),
  ('Coringa', 8.0, NULL, 'Otávio')
) AS v(titulo, nota, comentario, nome)
JOIN titulo t ON t.titulo = v.titulo;
