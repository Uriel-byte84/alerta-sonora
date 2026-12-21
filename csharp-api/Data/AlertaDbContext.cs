using AlertaSonora.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AlertaSonora.Api.Data;

public sealed class AlertaDbContext(DbContextOptions<AlertaDbContext> options) : DbContext(options)
{
    public DbSet<EventoAlerta> Eventos => Set<EventoAlerta>();
}
