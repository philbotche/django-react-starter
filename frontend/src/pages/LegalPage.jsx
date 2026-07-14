import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/layout/AppHeader'
import AppFooter from '../components/layout/AppFooter'

function Section({ title, children }) {
  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-primary)' }}>
        {title}
      </h2>
      <div className="text-sm leading-relaxed space-y-2" style={{ color: 'var(--color-on-surface-variant)' }}>
        {children}
      </div>
    </section>
  )
}

export default function LegalPage() {
  useEffect(() => {
    document.title = 'Mentions légales — Santé Sassandra'
  }, [])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-surface)' }}>
      <AppHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-12">
        <div className="mb-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm mb-6 transition-colors"
            style={{ color: 'var(--color-primary)' }}
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Retour à l'accueil
          </Link>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Mentions légales
          </h1>
          <p className="text-sm mt-2" style={{ color: 'var(--color-on-surface-variant)' }}>
            Dernière mise à jour : mai 2025
          </p>
        </div>

        <Section title="1. Éditeur du site">
          <p>
            Le site <strong>Santé Sassandra Connect</strong> est édité par une initiative citoyenne
            visant à améliorer l'accès à l'information sanitaire dans la région de Sassandra,
            Côte d'Ivoire.
          </p>
          <p>Contact : <a href="mailto:contact@sante-sassandra.ci" style={{ color: 'var(--color-primary)' }}>contact@sante-sassandra.ci</a></p>
        </Section>

        <Section title="2. Hébergement">
          <p>
            Le site est hébergé sur un serveur privé virtuel (VPS) situé en Europe.
            L'hébergeur assure la disponibilité et la sécurité de l'infrastructure technique.
          </p>
        </Section>

        <Section title="3. Objet du site">
          <p>
            Santé Sassandra Connect est un annuaire en ligne des établissements de santé
            (pharmacies, cliniques, hôpitaux, laboratoires) de la région de Sassandra.
            Il permet aux citoyens de trouver un établissement, de consulter ses informations
            et d'accéder aux contacts d'urgence locaux.
          </p>
          <p>
            Les informations publiées sont fournies par les gestionnaires des établissements
            et validées par l'équipe d'administration avant publication.
          </p>
        </Section>

        <Section title="4. Exactitude des informations">
          <p>
            L'éditeur s'efforce de maintenir des informations exactes et à jour.
            Toutefois, il ne peut garantir l'exhaustivité ni l'exactitude des données
            publiées par les établissements (horaires, services, contacts).
          </p>
          <p>
            En cas d'erreur ou d'information obsolète, vous pouvez nous contacter à
            l'adresse ci-dessus afin que nous procédions aux corrections nécessaires.
          </p>
        </Section>

        <Section title="5. Données personnelles">
          <p>
            Conformément à la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la
            protection des données à caractère personnel et aux recommandations de l'
            <strong>ARTCI</strong> (Autorité de Régulation des Télécommunications/TIC de
            Côte d'Ivoire), vous disposez d'un droit d'accès, de rectification et de
            suppression des données vous concernant.
          </p>
          <p>Les données collectées sont :</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Nom, prénom et adresse e-mail (lors de la création de compte gestionnaire)</li>
            <li>Numéro de téléphone (facultatif)</li>
            <li>Informations relatives aux établissements soumis</li>
          </ul>
          <p>
            Ces données sont utilisées exclusivement pour le fonctionnement du service
            et ne sont jamais cédées à des tiers.
          </p>
          <p>
            Pour exercer vos droits, contactez-nous à :
            <a href="mailto:contact@sante-sassandra.ci" className="ml-1" style={{ color: 'var(--color-primary)' }}>
              contact@sante-sassandra.ci
            </a>
          </p>
        </Section>

        <Section title="6. Cookies">
          <p>
            Ce site utilise uniquement des données de session stockées dans le navigateur
            (<em>localStorage</em>) pour maintenir votre connexion. Aucun cookie de
            traçage publicitaire ou de mesure d'audience tiers n'est utilisé.
          </p>
        </Section>

        <Section title="7. Propriété intellectuelle">
          <p>
            L'ensemble des contenus présents sur ce site (textes, logos, mise en page)
            sont la propriété de l'éditeur ou des établissements qui ont fourni leurs informations.
            Toute reproduction, même partielle, est interdite sans autorisation préalable.
          </p>
          <p>
            Les données cartographiques sont fournies par{' '}
            <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)' }}>
              OpenStreetMap
            </a>{' '}
            sous licence ODbL.
          </p>
        </Section>

        <Section title="8. Limitation de responsabilité">
          <p>
            L'éditeur ne saurait être tenu responsable des dommages directs ou indirects
            résultant de l'utilisation du site ou de l'indisponibilité temporaire du service.
          </p>
          <p>
            En cas d'urgence médicale, composez le <strong>15</strong> (SAMU) ou le{' '}
            <strong>185</strong> (Pompiers de Côte d'Ivoire).
          </p>
        </Section>

        <Section title="9. Droit applicable">
          <p>
            Les présentes mentions légales sont soumises au droit ivoirien.
            Tout litige relatif à l'utilisation du site sera soumis à la compétence
            exclusive des tribunaux compétents de Côte d'Ivoire.
          </p>
        </Section>
      </main>

      <AppFooter />
    </div>
  )
}
