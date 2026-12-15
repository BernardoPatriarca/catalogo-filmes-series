-- Imagens oficiais do TMDB (pôster 2:3 e imagem de fundo 16:9).
-- Gerado por scripts/buscar-imagens-tmdb.mjs. A aplicação só usa estas URLs fixas.
-- Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.

ALTER TABLE titulo ADD COLUMN backdrop_url VARCHAR(500);

-- A Origem -> TMDB movie/27205
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/9e3Dz7aCANy5aRUQF745IlNloJ1.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg'
 WHERE titulo = 'A Origem' AND ano_lancamento = 2010 AND tipo = 'FILME';
-- A Viagem de Chihiro -> TMDB movie/129
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/hhoKhsyJ3hFaxEm5pMdZRiTu2lJ.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/mSDsSDwaP3E7dEfUPWy4J0djt4O.jpg'
 WHERE titulo = 'A Viagem de Chihiro' AND ano_lancamento = 2001 AND tipo = 'FILME';
-- Batman: O Cavaleiro das Trevas -> TMDB movie/155
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/dutnVGV9ljCZh84bkTE1TVZ4s4Y.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/cfT29Im5VDvjE0RpyKOSdCKZal7.jpg'
 WHERE titulo = 'Batman: O Cavaleiro das Trevas' AND ano_lancamento = 2008 AND tipo = 'FILME';
-- Breaking Bad -> TMDB tv/1396
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/hGwm9Cj3CdbJIqQWNExQqiYmCd4.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg'
 WHERE titulo = 'Breaking Bad' AND ano_lancamento = 2008 AND tipo = 'SERIE';
-- Cidade de Deus -> TMDB movie/598
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/gfnXixcGC060QcG6JPxN6AMdVsq.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/uvitbjFU4JqvMwIkMWHp69bmUzG.jpg'
 WHERE titulo = 'Cidade de Deus' AND ano_lancamento = 2002 AND tipo = 'FILME';
-- Coringa -> TMDB movie/475557
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/xLxgVxFWvb9hhUyCDDXxRPPnFck.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/rlay2M5QYvi6igbGcFjq8jxeusY.jpg'
 WHERE titulo = 'Coringa' AND ano_lancamento = 2019 AND tipo = 'FILME';
-- Corra! -> TMDB movie/419430
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/A0RoSZh8PEYJgDMgM2EV7Ycz3dR.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/bBQHALHRAaaORlPNXv7fNcRXYdx.jpg'
 WHERE titulo = 'Corra!' AND ano_lancamento = 2017 AND tipo = 'FILME';
-- Friends -> TMDB tv/1668
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/tvpE7vPkZCmc1SVlGgfVABvcN6Z.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/l0qVZIpXtIo7km9u5Yqh0nKPOr5.jpg'
 WHERE titulo = 'Friends' AND ano_lancamento = 1994 AND tipo = 'SERIE';
-- Game of Thrones -> TMDB tv/1399
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/aqomTRKjNZkmNEeOZnEmWrFTmKU.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg'
 WHERE titulo = 'Game of Thrones' AND ano_lancamento = 2011 AND tipo = 'SERIE';
-- Interestelar -> TMDB movie/157336
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/tR1XVa5bxgdh2bRw2u0DzrgkO2l.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/8sNiAPPYU14PUepFNeSNGUTiHW.jpg'
 WHERE titulo = 'Interestelar' AND ano_lancamento = 2014 AND tipo = 'FILME';
-- La La Land: Cantando Estações -> TMDB movie/313369
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/AvMietG6xuobpSSdmVnKuTjv4bL.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/nlPCdZlHtRNcF6C9hzUH4ebmV1w.jpg'
 WHERE titulo = 'La La Land: Cantando Estações' AND ano_lancamento = 2016 AND tipo = 'FILME';
-- Matrix -> TMDB movie/603
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/lDqMDI3xpbB9UQRyeXfei0MXhqb.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg'
 WHERE titulo = 'Matrix' AND ano_lancamento = 1999 AND tipo = 'FILME';
-- O Iluminado -> TMDB movie/694
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/47BdQqDWnj3VIzpH9bd2agho2PN.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/AdKA2F1SzYPhSZdEbjH1Zh75UVQ.jpg'
 WHERE titulo = 'O Iluminado' AND ano_lancamento = 1980 AND tipo = 'FILME';
-- O Poderoso Chefão -> TMDB movie/238
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/oJagOzBu9Rdd9BrciseCm3U3MCU.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg'
 WHERE titulo = 'O Poderoso Chefão' AND ano_lancamento = 1972 AND tipo = 'FILME';
-- Oppenheimer -> TMDB movie/872585
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/dUPQszWoRSE9FucJTbVp2bwEi9G.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/neeNHeXjMF5fXoCJRsOmkNGC7q.jpg'
 WHERE titulo = 'Oppenheimer' AND ano_lancamento = 2023 AND tipo = 'FILME';
-- O Senhor dos Anéis: A Sociedade do Anel -> TMDB movie/120
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/tlvsNCwWEIgwAM23aNzTmMIcPEZ.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/oiwc338EoBgS4sEI2ixAny4KQKg.jpg'
 WHERE titulo = 'O Senhor dos Anéis: A Sociedade do Anel' AND ano_lancamento = 2001 AND tipo = 'FILME';
-- Parasita -> TMDB movie/496243
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/bNGW8zYA91VqTZfV3jnKHPEKKvB.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/hiKmpZMGZsrkA3cdce8a7Dpos1j.jpg'
 WHERE titulo = 'Parasita' AND ano_lancamento = 2019 AND tipo = 'FILME';
-- Pulp Fiction: Tempo de Violência -> TMDB movie/680
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/tptjnB2LDbuUWya9Cx5sQtv5hqb.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg'
 WHERE titulo = 'Pulp Fiction: Tempo de Violência' AND ano_lancamento = 1994 AND tipo = 'FILME';
-- Round 6 -> TMDB tv/93405
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/6gcHdboppvplmBWxvROc96NJnmm.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/2meX1nMdScFOoV4370rqHWKmXhY.jpg'
 WHERE titulo = 'Round 6' AND ano_lancamento = 2021 AND tipo = 'SERIE';
-- Stranger Things -> TMDB tv/66732
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/twfKp60THrcOIep9sjHODOOfO8d.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/9P4IIMYY3HifqeruZq0ZZ9g7YUi.jpg'
 WHERE titulo = 'Stranger Things' AND ano_lancamento = 2016 AND tipo = 'SERIE';
-- The Office -> TMDB tv/2316
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/vXffaUYOwkc6G2jb0RlCSdiqENb.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/bY2J2Jq8rSrKm5xCFtzYzqFh44o.jpg'
 WHERE titulo = 'The Office' AND ano_lancamento = 2005 AND tipo = 'SERIE';
-- Titanic -> TMDB movie/597
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/As0zX43h3w6kD2NS4uVHu9HKdEh.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/sCzcYW9h55WcesOqA12cgEr9Exw.jpg'
 WHERE titulo = 'Titanic' AND ano_lancamento = 1997 AND tipo = 'FILME';
-- Toy Story -> TMDB movie/862
UPDATE titulo SET poster_url = 'https://image.tmdb.org/t/p/w780/686F0CEPmI4ZXjFbWtIHQOBwnfI.jpg', backdrop_url = 'https://image.tmdb.org/t/p/w1280/8AqWECiUHnz1Crj69uB9vhiK9Le.jpg'
 WHERE titulo = 'Toy Story' AND ano_lancamento = 1995 AND tipo = 'FILME';
