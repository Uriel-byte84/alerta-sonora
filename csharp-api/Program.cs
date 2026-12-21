using AlertaSonora.Api.Data;
using AlertaSonora.Api.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var dbPath = Path.Combine(builder.Environment.ContentRootPath, "alerta_sonora.db");
builder.Services.AddDbContext<AlertaDbContext>(opt => opt.UseSqlite($"Data Source={dbPath}"));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AlertaDbContext>();
    db.Database.EnsureCreated();
}

app.MapGet("/health", () => Results.Ok(new { estado = "ok", servicio = "AlertaSonora.Api" }));

app.MapPost("/api/eventos", async (EventoAlerta evento, AlertaDbContext db) =>
{
    evento.Id = 0;
    evento.Etiqueta = string.IsNullOrWhiteSpace(evento.Etiqueta) ? "sin_clasificar_py" : evento.Etiqueta;
    evento.RegistradoUtc = DateTime.UtcNow;

    db.Eventos.Add(evento);
    await db.SaveChangesAsync();

    return Results.Created($"/api/eventos/{evento.Id}", evento);
});

app.MapGet("/api/eventos", async (string? modo, string? etiqueta, int limite, AlertaDbContext db) =>
{
    var query = db.Eventos.AsNoTracking().AsQueryable();

    if (!string.IsNullOrWhiteSpace(modo))
        query = query.Where(e => e.Modo == modo);

    if (!string.IsNullOrWhiteSpace(etiqueta))
        query = query.Where(e => e.Etiqueta == etiqueta);

    var take = limite is > 0 and <= 500 ? limite : 100;
    var items = await query.OrderByDescending(e => e.Id).Take(take).ToListAsync();

    return Results.Ok(items);
});

app.MapGet("/api/eventos/resumen", async (AlertaDbContext db) =>
{
    var total = await db.Eventos.CountAsync();
    var porEtiqueta = await db.Eventos
        .GroupBy(e => e.Etiqueta)
        .Select(g => new { etiqueta = g.Key, cantidad = g.Count() })
        .ToListAsync();

    return Results.Ok(new { total, porEtiqueta });
});

app.Run("http://0.0.0.0:5050");
