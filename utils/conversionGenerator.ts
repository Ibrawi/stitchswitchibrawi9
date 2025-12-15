
import { formats } from '../data/formats';
import { machines } from '../data/machines';
import { ConversionRoute, EmbroideryMachine, GeneratedContentMetadata } from '../types';
import { generatedContent } from '../data/generatedContent';

/**
 * Helper to find the machine associated with a format
 */
const getMachineByFormat = (formatSlug: string): EmbroideryMachine | undefined => {
  return machines.find(m => m.primaryFormat === formatSlug || m.supportedFormats.includes(formatSlug));
};

/**
 * Generates initial route data. 
 * Note: Rich HTML content is now loaded asynchronously in the component.
 */
const generateEnrichedContent = (source: typeof formats[0], target: typeof formats[0]) => {
  const slug = `${source.slug}-to-${target.slug}`;
  // Access metadata safely
  const aiData = (generatedContent as Record<string, GeneratedContentMetadata>)[slug];

  const sourceMachine = getMachineByFormat(source.slug);
  const targetMachine = getMachineByFormat(target.slug);
  const sourceExt = source.extensions[0];
  const targetExt = target.extensions[0];

  let guideTitle = `Understanding ${sourceExt} to ${targetExt} Conversion`;
  const guideContent: string[] = [];
  let machineContext = "";

  // Fallback content if AI data isn't loaded yet (though metadata should be there)
  guideContent.push(
      `Converting ${source.name} (${sourceExt}) to ${target.name} (${targetExt}) requires specialized processing.`,
      `The source file contains ${source.category === 'image' ? 'raster pixel data' : 'vector or stitch commands'}, while the target format is optimized for ${targetMachine ? targetMachine.brand : 'specific'} embroidery machines.`,
      `This tool ensures headers are rewritten correctly so your machine can recognize the file.`
  );

  return { 
    guideTitle: aiData?.title || guideTitle, 
    guideContent, 
    machineContext,
    hasRichContent: !!aiData // Flag to tell component to fetch JSON
  };
};

/**
 * Generates all valid conversion permutations between formats.
 */
export const generateConversions = (): ConversionRoute[] => {
  const routes: ConversionRoute[] = [];

  formats.forEach((source) => {
    formats.forEach((target) => {
      if (source.slug !== target.slug) {
        const slug = `${source.slug}-to-${target.slug}`;
        
        const sourceMachine = getMachineByFormat(source.slug);
        const targetMachine = getMachineByFormat(target.slug);
        const sourceName = sourceMachine ? sourceMachine.brand : source.name;
        const targetName = targetMachine ? targetMachine.brand : target.name;

        // SEO Optimized Titles (Fallback if AI meta is missing)
        let title = "";
        let h1 = "";
        
        if ((source.category === 'image' || source.category === 'vector') && (target.category === 'home' || target.category === 'industrial')) {
           title = `Convert ${source.extensions[0].toUpperCase()} to ${target.extensions[0].toUpperCase()} - Digitize for ${targetName}`;
           h1 = `Digitize ${source.extensions[0].toUpperCase()} to ${targetName} (${target.extensions[0]})`;
        } else {
             title = `Convert ${source.extensions[0].toUpperCase()} to ${target.extensions[0].toUpperCase()} Online Free`;
             h1 = `${source.extensions[0].toUpperCase()} to ${target.extensions[0].toUpperCase()} Converter`;
        }

        const enriched = generateEnrichedContent(source, target);
        const aiData = (generatedContent as Record<string, GeneratedContentMetadata>)[slug];
        
        const finalTitle = aiData?.title || title;
        const finalMeta = aiData?.metaDesc || `Free online ${source.extensions[0]} to ${target.extensions[0]} converter.`;

        routes.push({
          from: source.slug,
          to: target.slug,
          slug,
          title: finalTitle,
          metaDescription: finalMeta,
          h1,
          guideTitle: enriched.guideTitle,
          guideContent: enriched.guideContent,
          machineContext: enriched.machineContext,
          hasRichContent: enriched.hasRichContent
        });
      }
    });
  });

  return routes;
};

export const allConversionRoutes = generateConversions();
