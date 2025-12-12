using GestorDeTarefa.API.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GestorDeTarefa.API.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Board> Boards { get; set; }
    public DbSet<Section> Sections { get; set; }
    public DbSet<TaskItem> Tasks { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Map TaskItem to "tasks" table
        modelBuilder.Entity<TaskItem>().ToTable("tasks");
        modelBuilder.Entity<Section>().ToTable("sections");
        modelBuilder.Entity<Board>().ToTable("boards");

        // Relationships
        modelBuilder.Entity<Section>()
            .HasOne(s => s.Board)
            .WithMany(b => b.Sections)
            .HasForeignKey(s => s.BoardId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<TaskItem>()
            .HasOne(t => t.Section)
            .WithMany(s => s.Tasks)
            .HasForeignKey(t => t.SectionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
