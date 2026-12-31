using GithubCompany.Auth.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace GithubCompany.Auth.Data;

public sealed class AuthDbContext : DbContext
{
    public AuthDbContext(DbContextOptions<AuthDbContext> options)
        : base(options)
    {
    }

    public DbSet<AppUser> Users => Set<AppUser>();

    public DbSet<UserFloor> UserFloors => Set<UserFloor>();

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public DbSet<DeviceType> DeviceTypes => Set<DeviceType>();

    public DbSet<Device> Devices => Set<Device>();

    public DbSet<MeshDevice> MeshDevices => Set<MeshDevice>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(user => user.Email).IsUnique();
            entity.Property(user => user.Email).HasMaxLength(256);
            entity.Property(user => user.PasswordHash).HasMaxLength(512);
            entity.Property(user => user.Name).HasMaxLength(100);
            entity.Property(user => user.FirstName).HasMaxLength(100);
            entity.Property(user => user.LastName).HasMaxLength(100);
            entity.Property(user => user.Role).HasMaxLength(20);
        });

        modelBuilder.Entity<UserFloor>(entity =>
        {
            entity.HasKey(floor => new { floor.UserId, floor.FloorSlug });
            entity.Property(floor => floor.FloorSlug).HasMaxLength(32);
            entity.HasOne(floor => floor.User)
                .WithMany(user => user.Floors)
                .HasForeignKey(floor => floor.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(token => token.TokenHash).IsUnique();
            entity.Property(token => token.TokenHash).HasMaxLength(128);
            entity.Property(token => token.ReplacedByHash).HasMaxLength(128);
            entity.HasOne(token => token.User)
                .WithMany(user => user.RefreshTokens)
                .HasForeignKey(token => token.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DeviceType>(entity =>
        {
            entity.HasIndex(type => type.Name).IsUnique();
            entity.Property(type => type.Name).HasMaxLength(50);
            entity.Property(type => type.Description).HasMaxLength(200);
        });

        modelBuilder.Entity<Device>(entity =>
        {
            entity.HasIndex(device => device.MacAddress).IsUnique();
            entity.Property(device => device.Name).HasMaxLength(100);
            entity.Property(device => device.Location).HasMaxLength(100);
            entity.Property(device => device.MacAddress).HasMaxLength(17);
            entity.Property(device => device.SerialNumber).HasMaxLength(50);
            entity.Property(device => device.Color).HasMaxLength(20);
            entity.Property(device => device.Mode).HasMaxLength(20);
            entity.HasOne(device => device.DeviceType)
                .WithMany(type => type.Devices)
                .HasForeignKey(device => device.DeviceTypeId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<MeshDevice>(entity =>
        {
            entity.HasIndex(md => new { md.FloorSlug, md.MeshId }).IsUnique();
            entity.HasIndex(md => md.DeviceId);
            entity.Property(md => md.FloorSlug).HasMaxLength(32);
            entity.Property(md => md.MeshId).HasMaxLength(100);
            entity.HasOne(md => md.Device)
                .WithMany()
                .HasForeignKey(md => md.DeviceId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
