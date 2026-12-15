package com.catalogo.resource;

import com.catalogo.dto.AvaliacaoDTO;
import com.catalogo.dto.AvaliacaoRequestDTO;
import com.catalogo.service.AvaliacaoService;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;


@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Tag(name = "Avaliações", description = "Avaliações (notas e comentários) de filmes e séries")
// Listar e criar avaliações de um título ficam em TituloResource (/api/titulos/{id}/avaliacoes):
// uma classe sem @Path não consegue atender URLs sob o @Path("/api/titulos") de outra classe.
public class AvaliacaoResource {

    @Inject
    AvaliacaoService avaliacaoService;

    @PUT
    @Path("/api/avaliacoes/{id}")
    @Operation(summary = "Atualiza uma avaliação")
    public AvaliacaoDTO update(@PathParam("id") Long id, @Valid AvaliacaoRequestDTO dto) {
        return avaliacaoService.update(id, dto);
    }

    @DELETE
    @Path("/api/avaliacoes/{id}")
    @Operation(summary = "Remove uma avaliação")
    public Response delete(@PathParam("id") Long id) {
        avaliacaoService.delete(id);
        return Response.noContent().build();
    }
}
